'use client'

import { useState, useEffect } from 'react'
import { Plus, Globe, Building2, Pencil, Trash2, X, Check, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

interface College {
  id: string; nom: string; siteInternet?: string
  _count?: { departements: number; etudiants: number }
}

export function CollegesClient() {
  const [colleges, setColleges] = useState<College[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<College | null>(null)
  const [form, setForm] = useState({ nom: '', siteInternet: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => { fetch() }, [])

  async function fetch() {
    const res = await window.fetch('/api/colleges')
    setColleges(await res.json())
    setLoading(false)
  }

  function openAdd() { setForm({ nom: '', siteInternet: '' }); setEditing(null); setShowForm(true); setError('') }
  function openEdit(c: College) { setForm({ nom: c.nom, siteInternet: c.siteInternet || '' }); setEditing(c); setShowForm(true); setError('') }

  async function handleSave() {
    if (!form.nom) { setError('Le nom est requis.'); return }
    // URL validation
    if (form.siteInternet && !form.siteInternet.startsWith('http')) {
      setError('URL invalide. Commencer par https://'); return
    }
    setSaving(true); setError('')
    const method = editing ? 'PATCH' : 'POST'
    const url = editing ? `/api/colleges/${editing.id}` : '/api/colleges'
    const res = await window.fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (res.ok) { setShowForm(false); fetch() } else {
      const d = await res.json(); setError(d.error || 'Erreur')
    }
    setSaving(false)
  }

  async function handleDelete(id: string) {
    setDeleteError('')
    const res = await window.fetch(`/api/colleges/${id}`, { method: 'DELETE' })
    if (res.ok) { fetch() } else {
      const d = await res.json(); setDeleteError(d.error || 'Erreur')
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between animate-fade-up">
        <div>
          <h1 className="font-display text-2xl italic">Gestion des Collèges</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {colleges.length} collège{colleges.length !== 1 ? 's' : ''} — Administrateur uniquement
          </p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="w-4 h-4" /> Nouveau collège
        </Button>
      </div>

      {deleteError && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm animate-fade-up">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {deleteError}
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="h-40 rounded-xl bg-secondary animate-pulse" />
          ))
        ) : colleges.length === 0 ? (
          <div className="col-span-full text-center py-12 text-muted-foreground">Aucun collège créé</div>
        ) : (
          colleges.map((c, i) => (
            <div
              key={c.id}
              className="rounded-xl border border-border bg-card p-5 hover:border-primary/30 transition-all group animate-fade-up"
              style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'both' }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-primary" />
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(c)} className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(c.id)} className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <h3 className="font-semibold">{c.nom}</h3>
              {c.siteInternet && (
                <a href={c.siteInternet} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-primary hover:underline mt-1 truncate"
                >
                  <Globe className="w-3 h-3 shrink-0" />
                  {c.siteInternet.replace(/^https?:\/\//, '')}
                </a>
              )}
              <div className="flex gap-2 mt-4">
                <Badge variant="secondary">{c._count?.departements ?? 0} dép.</Badge>
                <Badge variant="outline">{c._count?.etudiants ?? 0} étud.</Badge>
              </div>
            </div>
          ))
        )}
      </div>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Modifier le collège' : 'Nouveau collège'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Nom du collège *</Label>
              <Input value={form.nom} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))} placeholder="ex: Collège UICI - Campus Sud" />
            </div>
            <div className="space-y-1.5">
              <Label>Site internet</Label>
              <Input value={form.siteInternet} onChange={e => setForm(f => ({ ...f, siteInternet: e.target.value }))} placeholder="https://uici.ac.ma" />
            </div>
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
