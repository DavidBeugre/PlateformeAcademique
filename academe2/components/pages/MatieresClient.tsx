'use client'

import { useState, useEffect } from 'react'
import { Plus, MapPin, Users, BookOpen, AlertCircle, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

export function MatieresClient({ role }: { role: string }) {
  const [matieres, setMatieres] = useState<any[]>([])
  const [salles, setSalles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [showSalleForm, setShowSalleForm] = useState(false)
  const [form, setForm] = useState({ nom: '', code: '', coefficient: '1', salleId: '' })
  const [salleForm, setSalleForm] = useState({ nom: '', capacite: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const canManage = ['ADMIN', 'CHEF_DEPARTEMENT'].includes(role)

  useEffect(() => { fetchAll() }, [])

  async function fetchAll() {
    const [mats, sals] = await Promise.all([
      fetch('/api/matieres').then(r => r.json()),
      fetch('/api/salles').then(r => r.json()),
    ])
    setMatieres(mats); setSalles(sals); setLoading(false)
  }

  async function saveMat() {
    if (!form.nom) { setError('Nom requis'); return }
    setSaving(true); setError('')
    const res = await fetch('/api/matieres', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, salleId: form.salleId || null })
    })
    if (res.ok) { setShowForm(false); fetchAll() }
    else { const d = await res.json(); setError(d.error || 'Erreur') }
    setSaving(false)
  }

  async function saveSalle() {
    if (!salleForm.nom || !salleForm.capacite) { setError('Tous les champs sont requis'); return }
    setSaving(true); setError('')
    const res = await fetch('/api/salles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(salleForm)
    })
    if (res.ok) { setShowSalleForm(false); setSalleForm({ nom: '', capacite: '' }); fetchAll() }
    else setError('Erreur')
    setSaving(false)
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between animate-fade-up">
        <div>
          <h1 className="font-display text-2xl italic">Matières & Salles</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{matieres.length} matière{matieres.length !== 1 ? 's' : ''} — {salles.length} salle{salles.length !== 1 ? 's' : ''}</p>
        </div>
        {canManage && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => { setShowSalleForm(true); setError('') }} className="gap-2">
              <MapPin className="w-4 h-4" /> Salle
            </Button>
            <Button onClick={() => { setShowForm(true); setError('') }} className="gap-2">
              <Plus className="w-4 h-4" /> Matière
            </Button>
          </div>
        )}
      </div>

      {/* Matieres grid */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Matières</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {loading ? (
            [...Array(6)].map((_, i) => <div key={i} className="h-40 rounded-xl bg-secondary animate-pulse" />)
          ) : matieres.length === 0 ? (
            <div className="col-span-full text-center py-8 text-muted-foreground text-sm">Aucune matière</div>
          ) : (
            matieres.map((mat, i) => (
              <div
                key={mat.id}
                className="rounded-xl border border-border bg-card p-5 hover:border-primary/30 transition-all animate-fade-up"
                style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both' }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold">{mat.nom}</h3>
                    {mat.code && <span className="text-xs font-mono text-muted-foreground">{mat.code}</span>}
                  </div>
                  <Badge variant="secondary" className="font-mono text-xs">×{mat.coefficient}</Badge>
                </div>

                {mat.salle && (
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground mt-2">
                    <MapPin className="w-3 h-3" />
                    {mat.salle.nom} — {mat.salle.capacite} places
                  </p>
                )}

                <div className="flex items-center gap-2 mt-3">
                  <Badge variant="outline" className="text-xs">
                    <Users className="w-3 h-3 mr-1" />
                    {mat._count?.enseignants || 0} ens.
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {mat._count?.notes || 0} notes
                  </Badge>
                </div>

                {mat.moyenne !== null && mat.moyenne !== undefined && (
                  <div className="mt-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Moyenne de classe</span>
                      <span className="font-mono">{mat.moyenne.toFixed(2)}/20</span>
                    </div>
                    <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div
                        className={cn("h-full rounded-full transition-all",
                          mat.moyenne >= 14 ? "bg-emerald-500" : mat.moyenne >= 10 ? "bg-amber-500" : "bg-red-500"
                        )}
                        style={{ width: `${(mat.moyenne / 20) * 100}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Salles */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Salles disponibles</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {salles.map(salle => (
            <div key={salle.id} className="rounded-lg border border-border bg-card p-3">
              <p className="font-medium text-sm">{salle.nom}</p>
              <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                <Users className="w-3 h-3" />{salle.capacite} places
              </p>
              <p className="text-xs text-muted-foreground mt-1">{salle.matieres?.length || 0} matière{(salle.matieres?.length || 0) !== 1 ? 's' : ''}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Matière Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nouvelle matière</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5"><Label>Nom *</Label><Input value={form.nom} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))} placeholder="ex: Mathématiques" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Code</Label><Input className="font-mono" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="MAT101" /></div>
              <div className="space-y-1.5"><Label>Coefficient</Label><Input type="number" min="0.5" step="0.5" value={form.coefficient} onChange={e => setForm(f => ({ ...f, coefficient: e.target.value }))} /></div>
            </div>
            <div className="space-y-1.5">
              <Label>Salle de cours (fixe)</Label>
              <Select value={form.salleId} onValueChange={v => setForm(f => ({ ...f, salleId: v }))}>
                <SelectTrigger><SelectValue placeholder="Sélectionner une salle" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Aucune</SelectItem>
                  {salles.map(s => <SelectItem key={s.id} value={s.id}>{s.nom} ({s.capacite} places)</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Annuler</Button>
            <Button onClick={saveMat} disabled={saving}>{saving ? 'Enregistrement...' : 'Créer'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Salle Dialog */}
      <Dialog open={showSalleForm} onOpenChange={setShowSalleForm}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nouvelle salle</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5"><Label>Nom *</Label><Input value={salleForm.nom} onChange={e => setSalleForm(f => ({ ...f, nom: e.target.value }))} placeholder="ex: Amphi A" /></div>
            <div className="space-y-1.5"><Label>Capacité (places) *</Label><Input type="number" value={salleForm.capacite} onChange={e => setSalleForm(f => ({ ...f, capacite: e.target.value }))} /></div>
            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSalleForm(false)}>Annuler</Button>
            <Button onClick={saveSalle} disabled={saving}>{saving ? 'Enregistrement...' : 'Créer'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
