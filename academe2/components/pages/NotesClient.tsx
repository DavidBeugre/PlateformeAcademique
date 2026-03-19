'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, TrendingUp, AlertCircle, Calculator } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

function noteVariant(v: number) {
  if (v >= 14) return 'success'
  if (v >= 10) return 'warning'
  return 'destructive'
}

export function NotesClient({ role }: { role: string }) {
  const [notes, setNotes] = useState<any[]>([])
  const [etudiants, setEtudiants] = useState<any[]>([])
  const [matieres, setMatieres] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ etudiantId: '', matiereId: '', valeur: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const canEnterNotes = role !== 'ETUDIANT'
  const isEtudiant = role === 'ETUDIANT'

  useEffect(() => { fetchAll() }, [])

  async function fetchAll() {
    const [nts, ets, mats] = await Promise.all([
      fetch('/api/notes').then(r => r.json()),
      fetch('/api/etudiants').then(r => r.json()),
      fetch('/api/matieres').then(r => r.json()),
    ])
    setNotes(nts); setEtudiants(ets); setMatieres(mats); setLoading(false)
  }

  const filtered = notes.filter(n =>
    `${n.etudiant?.nom} ${n.etudiant?.prenom} ${n.matiere?.nom} ${n.etudiant?.matricule}`.toLowerCase().includes(search.toLowerCase())
  )

  async function handleSave() {
    const val = parseFloat(form.valeur)
    if (!form.etudiantId || !form.matiereId || isNaN(val)) { setError('Tous les champs sont requis'); return }
    if (val < 0 || val > 20) { setError('Note invalide (0–20)'); return }
    setSaving(true); setError(''); setSuccess('')
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
    if (res.ok) {
      setSuccess('Note enregistrée !')
      setForm({ etudiantId: '', matiereId: '', valeur: '' })
      fetchAll()
    } else { const d = await res.json(); setError(d.error || 'Erreur') }
    setSaving(false)
  }

  // Compute moyennes par matière
  const moyennesParMatiere = matieres.map(mat => {
    const notesForMat = notes.filter(n => n.matiereId === mat.id)
    const moy = notesForMat.length > 0
      ? notesForMat.reduce((s: number, n: any) => s + n.valeur, 0) / notesForMat.length
      : null
    return { ...mat, moyenne: moy, count: notesForMat.length }
  }).filter(m => m.count > 0)

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between animate-fade-up">
        <div>
          <h1 className="font-display text-2xl italic">Notes & Moyennes</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {isEtudiant ? 'Vos résultats académiques' : `${notes.length} note${notes.length !== 1 ? 's' : ''} enregistrée${notes.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        {canEnterNotes && (
          <Button onClick={() => { setShowForm(true); setError(''); setSuccess('') }} className="gap-2">
            <Plus className="w-4 h-4" /> Saisir une note
          </Button>
        )}
      </div>

      {/* Moyennes par matière */}
      {moyennesParMatiere.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5 animate-fade-up" style={{ animationDelay: '100ms', animationFillMode: 'both' }}>
          <div className="flex items-center gap-2 mb-4">
            <Calculator className="w-4 h-4 text-primary" />
            <h2 className="font-semibold text-sm">Calcul automatique des moyennes par matière</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {moyennesParMatiere.map(mat => (
              <div key={mat.id} className="p-3 rounded-lg border border-border bg-secondary/30">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium truncate">{mat.nom}</p>
                  <Badge variant={mat.moyenne >= 14 ? "success" : mat.moyenne >= 10 ? "warning" : "destructive"} className="font-mono text-xs shrink-0">
                    {mat.moyenne?.toFixed(2)}/20
                  </Badge>
                </div>
                <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                  <div
                    className={cn("h-full rounded-full", mat.moyenne >= 14 ? "bg-emerald-500" : mat.moyenne >= 10 ? "bg-amber-500" : "bg-red-500")}
                    style={{ width: `${(mat.moyenne / 20) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">{mat.count} étudiant{mat.count !== 1 ? 's' : ''} noté{mat.count !== 1 ? 's' : ''} · coeff. {mat.coefficient}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search */}
      {!isEtudiant && (
        <div className="relative animate-fade-up" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Rechercher..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      )}

      {/* Notes table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden animate-fade-up" style={{ animationDelay: '300ms', animationFillMode: 'both' }}>
        {loading ? (
          <div className="p-8 text-center text-muted-foreground text-sm">Chargement...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground text-sm">Aucune note trouvée</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/40">
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Étudiant</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Matière</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Note</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(note => (
                <tr key={note.id} className="table-row-hover transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium">{note.etudiant?.prenom} {note.etudiant?.nom}</p>
                    <p className="text-xs font-mono text-muted-foreground">{note.etudiant?.matricule}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm">{note.matiere?.nom}</p>
                    {note.matiere?.code && <p className="text-xs font-mono text-muted-foreground">{note.matiere.code}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-20 h-1.5 bg-secondary rounded-full overflow-hidden hidden sm:block">
                        <div className={cn("h-full rounded-full", note.valeur >= 14 ? "bg-emerald-500" : note.valeur >= 10 ? "bg-amber-500" : "bg-red-500")}
                          style={{ width: `${(note.valeur / 20) * 100}%` }} />
                      </div>
                      <Badge variant={noteVariant(note.valeur) as any} className="font-mono">{note.valeur}/20</Badge>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground hidden md:table-cell">
                    {new Date(note.updatedAt).toLocaleDateString('fr-FR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Saisie note */}
      <Dialog open={showForm} onOpenChange={v => { setShowForm(v); if (!v) { setError(''); setSuccess('') } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Saisir / modifier une note</DialogTitle>
            <DialogDescription>Si une note existe déjà pour cet étudiant et cette matière, elle sera mise à jour (recalcul automatique des moyennes).</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label>Étudiant *</Label>
              <Select value={form.etudiantId} onValueChange={v => setForm(f => ({ ...f, etudiantId: v }))}>
                <SelectTrigger><SelectValue placeholder="Sélectionner un étudiant" /></SelectTrigger>
                <SelectContent>
                  {etudiants.map(e => <SelectItem key={e.id} value={e.id}>{e.prenom} {e.nom} — {e.matricule}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Matière *</Label>
              <Select value={form.matiereId} onValueChange={v => setForm(f => ({ ...f, matiereId: v }))}>
                <SelectTrigger><SelectValue placeholder="Sélectionner une matière" /></SelectTrigger>
                <SelectContent>
                  {matieres.map(m => <SelectItem key={m.id} value={m.id}>{m.nom} {m.code ? `(${m.code})` : ''}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Note (0–20) *</Label>
              <Input type="number" min="0" max="20" step="0.5" value={form.valeur} onChange={e => setForm(f => ({ ...f, valeur: e.target.value }))} placeholder="ex: 14.5" />
            </div>
            {error && <p className="text-destructive text-sm flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5" />{error}</p>}
            {success && <p className="text-emerald-400 text-sm flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5" />{success}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Fermer</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? 'Enregistrement...' : 'Enregistrer'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
