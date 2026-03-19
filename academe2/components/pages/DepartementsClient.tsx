'use client'

import { useState, useEffect } from 'react'
import { Plus, Star, Users, Pencil, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

export function DepartementsClient({ role }: { role: string }) {
  const [departements, setDepartements] = useState<any[]>([])
  const [colleges, setColleges] = useState<any[]>([])
  const [enseignants, setEnseignants] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ nom: '', code: '', collegeId: '', responsableId: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { fetchAll() }, [])

  async function fetchAll() {
    const [d, c, e] = await Promise.all([
      fetch('/api/departements').then(r => r.json()),
      fetch('/api/colleges').then(r => r.json()),
      fetch('/api/enseignants').then(r => r.json()),
    ])
    setDepartements(d)
    setColleges(c)
    setEnseignants(e)
    setLoading(false)
  }

  function openAdd() {
    setForm({ nom: '', code: '', collegeId: '', responsableId: '' })
    setEditing(null); setShowForm(true); setError('')
  }

  function openEdit(d: any) {
    setForm({ nom: d.nom, code: d.code, collegeId: d.collegeId, responsableId: d.responsableId || '' })
    setEditing(d); setShowForm(true); setError('')
  }

  async function handleSave() {
    if (!form.nom || !form.code) { setError('Nom et code sont requis.'); return }
    if (!editing && !form.collegeId) { setError('Collège requis.'); return }
    setSaving(true); setError('')

    const method = editing ? 'PATCH' : 'POST'
    const url = editing ? `/api/departements/${editing.id}` : '/api/departements'
    const res = await fetch(url, {
      method, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, responsableId: form.responsableId || null })
    })
    if (res.ok) { setShowForm(false); fetchAll() }
    else { const d = await res.json(); setError(d.error || 'Erreur') }
    setSaving(false)
  }

  // Filter enseignants by dept for responsable assignment
  const ensForDept = editing
    ? enseignants.filter(e => e.departementId === editing.id)
    : enseignants

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between animate-fade-up">
        <div>
          <h1 className="font-display text-2xl italic">Gestion des Départements</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{departements.length} département{departements.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="w-4 h-4" /> Nouveau département
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {loading ? (
          [...Array(4)].map((_, i) => <div key={i} className="h-44 rounded-xl bg-secondary animate-pulse" />)
        ) : departements.length === 0 ? (
          <div className="col-span-full text-center py-12 text-muted-foreground">Aucun département</div>
        ) : (
          departements.map((dept, i) => (
            <div
              key={dept.id}
              className="rounded-xl border border-border bg-card p-5 hover:border-primary/30 transition-all group animate-fade-up"
              style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'both' }}
            >
              <div className="flex items-start justify-between mb-1">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{dept.nom}</h3>
                    <Badge variant="outline" className="text-xs font-mono">{dept.code}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{dept.college?.nom}</p>
                </div>
                <div className="flex items-center gap-2">
                  {dept.moyenne !== null && dept.moyenne !== undefined && (
                    <Badge variant={dept.moyenne >= 10 ? "success" : "destructive"} className="font-mono">
                      {dept.moyenne.toFixed(1)}/20
                    </Badge>
                  )}
                  <button
                    onClick={() => openEdit(dept)}
                    className="p-1.5 rounded-md opacity-0 group-hover:opacity-100 hover:bg-secondary text-muted-foreground hover:text-foreground transition-all"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {dept.responsable && (
                <div className="flex items-center gap-2 mt-3 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <Star className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-amber-400">Responsable</p>
                    <p className="text-xs text-muted-foreground truncate">{dept.responsable.prenom} {dept.responsable.nom}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Users className="w-3.5 h-3.5" />
                  {dept._count?.enseignants || 0} enseignant{(dept._count?.enseignants || 0) !== 1 ? 's' : ''}
                </div>
              </div>

              {dept.enseignants && dept.enseignants.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {dept.enseignants.slice(0, 3).map((e: any) => (
                    <Badge key={e.id} variant="outline" className="text-xs">{e.prenom} {e.nom}</Badge>
                  ))}
                  {dept.enseignants.length > 3 && (
                    <Badge variant="outline" className="text-xs">+{dept.enseignants.length - 3}</Badge>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Modifier le département' : 'Nouveau département'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Nom *</Label>
                <Input value={form.nom} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))} placeholder="ex: Informatique" />
              </div>
              <div className="space-y-1.5">
                <Label>Code *</Label>
                <Input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="ex: INFO" className="font-mono" />
              </div>
            </div>
            {!editing && (
              <div className="space-y-1.5">
                <Label>Collège *</Label>
                <Select value={form.collegeId} onValueChange={v => setForm(f => ({ ...f, collegeId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner un collège" /></SelectTrigger>
                  <SelectContent>
                    {colleges.map(c => <SelectItem key={c.id} value={c.id}>{c.nom}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
            {editing && (
              <div className="space-y-1.5">
                <Label>Responsable du département</Label>
                <p className="text-xs text-muted-foreground">Seuls les enseignants de ce département sont éligibles.</p>
                <Select value={form.responsableId} onValueChange={v => setForm(f => ({ ...f, responsableId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Aucun responsable" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Aucun</SelectItem>
                    {ensForDept.map((e: any) => (
                      <SelectItem key={e.id} value={e.id}>{e.prenom} {e.nom} — {e.grade || 'Enseignant'}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            {error && <p className="text-destructive text-sm flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5" />{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Annuler</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? 'Enregistrement...' : editing ? 'Modifier' : 'Créer'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
