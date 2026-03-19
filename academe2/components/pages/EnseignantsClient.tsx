'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, Printer, Star, Phone, Mail, Calendar, Hash, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn, formatDate } from '@/lib/utils'

export function EnseignantsClient({ role, session }: { role: string; session: any }) {
  const [enseignants, setEnseignants] = useState<any[]>([])
  const [departements, setDepartements] = useState<any[]>([])
  const [matieres, setMatieres] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [showFiche, setShowFiche] = useState<any>(null)
  const [form, setForm] = useState({
    nom: '', prenom: '', tel: '', mail: '', matricule: '',
    datePriseFunction: '', indice: '', grade: '',
    departementId: '', matiereId: '', password: ''
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const canManage = ['ADMIN', 'CHEF_DEPARTEMENT'].includes(role)
  const isEnseignant = role === 'ENSEIGNANT'

  useEffect(() => { fetchAll() }, [])

  async function fetchAll() {
    const [ens, depts, mats] = await Promise.all([
      fetch('/api/enseignants').then(r => r.json()),
      fetch('/api/departements').then(r => r.json()),
      fetch('/api/matieres').then(r => r.json()),
    ])
    setEnseignants(ens)
    setDepartements(depts)
    setMatieres(mats)
    setLoading(false)
  }

  const filtered = enseignants.filter(e =>
    `${e.nom} ${e.prenom} ${e.mail} ${e.matricule} ${e.departement?.nom}`.toLowerCase().includes(search.toLowerCase())
  )

  async function handleSubmit() {
    const required = ['nom', 'prenom', 'mail', 'matricule', 'datePriseFunction', 'indice', 'departementId']
    for (const f of required) {
      if (!(form as any)[f]) { setError(`Champ requis: ${f}`); return }
    }
    setSaving(true); setError('')
    const res = await fetch('/api/enseignants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
    if (res.ok) { setShowForm(false); fetchAll() }
    else { const d = await res.json(); setError(d.error || 'Erreur') }
    setSaving(false)
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-5">
      <div className="flex items-center justify-between animate-fade-up">
        <div>
          <h1 className="font-display text-2xl italic">
            {isEnseignant ? 'Mon Profil' : 'Gestion des Enseignants'}
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {isEnseignant ? 'Consultez et imprimez votre fiche signalétique' : `${enseignants.length} enseignant${enseignants.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        {canManage && (
          <Button onClick={() => { setShowForm(true); setError('') }} className="gap-2">
            <Plus className="w-4 h-4" /> Ajouter
          </Button>
        )}
      </div>

      {!isEnseignant && (
        <div className="relative animate-fade-up" style={{ animationDelay: '100ms', animationFillMode: 'both' }}>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Rechercher..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden animate-fade-up" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
        {loading ? (
          <div className="p-8 text-center text-muted-foreground text-sm">Chargement...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground text-sm">Aucun enseignant trouvé</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/40">
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Enseignant</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">Contact</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Département</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Matière</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden xl:table-cell">Indice</th>
                <th className="px-4 py-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(ens => (
                <tr key={ens.id} className="table-row-hover transition-colors group">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/15 flex items-center justify-center text-xs font-bold text-emerald-400 shrink-0">
                        {ens.prenom[0]}{ens.nom[0]}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{ens.prenom} {ens.nom}</p>
                          {ens.responsableDe && <Star className="w-3 h-3 text-amber-400" />}
                        </div>
                        <p className="text-xs text-muted-foreground font-mono">{ens.matricule}</p>
                        {ens.grade && <p className="text-xs text-muted-foreground">{ens.grade}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <p className="text-muted-foreground truncate max-w-[180px] text-xs">{ens.mail}</p>
                    {ens.tel && <p className="text-muted-foreground text-xs">{ens.tel}</p>}
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <p className="text-sm">{ens.departement?.nom}</p>
                    <p className="text-xs text-muted-foreground">{ens.departement?.college?.nom}</p>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    {ens.matiere ? (
                      <Badge variant="secondary">{ens.matiere.nom}</Badge>
                    ) : <span className="text-muted-foreground text-xs">—</span>}
                  </td>
                  <td className="px-4 py-3 hidden xl:table-cell">
                    <span className="font-mono text-sm">{ens.indice}</span>
                  </td>
                  <td className="px-4 py-3">
                    <Button variant="ghost" size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity h-7 w-7 text-muted-foreground"
                      onClick={() => setShowFiche(ens)}
                      title="Fiche signalétique"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Dialog */}
      {canManage && (
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle>Nouvel enseignant</DialogTitle>
              <DialogDescription>Un compte de connexion sera créé automatiquement.</DialogDescription>
            </DialogHeader>
            <div className="space-y-3 py-2 max-h-[60vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label>Prénom *</Label><Input value={form.prenom} onChange={e => setForm(f => ({ ...f, prenom: e.target.value }))} /></div>
                <div className="space-y-1.5"><Label>Nom *</Label><Input value={form.nom} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))} /></div>
              </div>
              <div className="space-y-1.5"><Label>Matricule *</Label><Input className="font-mono" value={form.matricule} onChange={e => setForm(f => ({ ...f, matricule: e.target.value }))} placeholder="ENS-001" /></div>
              <div className="space-y-1.5"><Label>Email *</Label><Input type="email" value={form.mail} onChange={e => setForm(f => ({ ...f, mail: e.target.value }))} /></div>
              <div className="space-y-1.5"><Label>Mot de passe initial</Label><Input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="changeme123 (par défaut)" /></div>
              <div className="space-y-1.5"><Label>Téléphone</Label><Input value={form.tel} onChange={e => setForm(f => ({ ...f, tel: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label>Date de prise de fonction *</Label><Input type="date" value={form.datePriseFunction} onChange={e => setForm(f => ({ ...f, datePriseFunction: e.target.value }))} /></div>
                <div className="space-y-1.5"><Label>Indice *</Label><Input type="number" value={form.indice} onChange={e => setForm(f => ({ ...f, indice: e.target.value }))} /></div>
              </div>
              <div className="space-y-1.5"><Label>Grade</Label><Input value={form.grade} onChange={e => setForm(f => ({ ...f, grade: e.target.value }))} placeholder="ex: Professeur, Maître de conférences" /></div>
              <div className="space-y-1.5">
                <Label>Département *</Label>
                <Select value={form.departementId} onValueChange={v => setForm(f => ({ ...f, departementId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                  <SelectContent>{departements.map(d => <SelectItem key={d.id} value={d.id}>{d.nom} ({d.code})</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Matière enseignée</Label>
                <Select value={form.matiereId} onValueChange={v => setForm(f => ({ ...f, matiereId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                  <SelectContent>{matieres.map(m => <SelectItem key={m.id} value={m.id}>{m.nom}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              {error && <p className="text-destructive text-sm flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5" />{error}</p>}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowForm(false)}>Annuler</Button>
              <Button onClick={handleSubmit} disabled={saving}>{saving ? 'Enregistrement...' : 'Ajouter'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Fiche Dialog */}
      <Dialog open={!!showFiche} onOpenChange={() => setShowFiche(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Fiche signalétique — Enseignant</DialogTitle></DialogHeader>
          {showFiche && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-secondary border border-border">
                <div className="w-12 h-12 rounded-full bg-emerald-500/15 flex items-center justify-center text-lg font-bold text-emerald-400">
                  {showFiche.prenom[0]}{showFiche.nom[0]}
                </div>
                <div>
                  <p className="font-semibold text-lg">{showFiche.prenom} {showFiche.nom}</p>
                  {showFiche.grade && <p className="text-sm text-muted-foreground">{showFiche.grade}</p>}
                  {showFiche.responsableDe && <Badge variant="warning" className="mt-1">Responsable de département</Badge>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="space-y-0.5">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Matricule</p>
                  <p className="font-mono font-medium">{showFiche.matricule}</p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Indice</p>
                  <p className="font-mono font-medium">{showFiche.indice}</p>
                </div>
                {showFiche.tel && (
                  <div className="space-y-0.5">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Téléphone</p>
                    <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-muted-foreground" />{showFiche.tel}</p>
                  </div>
                )}
                <div className="space-y-0.5">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Email</p>
                  <p className="flex items-center gap-1.5 truncate"><Mail className="w-3.5 h-3.5 text-muted-foreground shrink-0" />{showFiche.mail}</p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Département</p>
                  <p>{showFiche.departement?.nom}</p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Prise de fonction</p>
                  <p className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-muted-foreground" />{formatDate(showFiche.datePriseFunction)}</p>
                </div>
              </div>
              {showFiche.matiere && (
                <div className="p-3 rounded-lg border border-border bg-card">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Matière dispensée</p>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{showFiche.matiere.nom}</Badge>
                    {showFiche.matiere.code && <span className="text-xs font-mono text-muted-foreground">{showFiche.matiere.code}</span>}
                    {showFiche.matiere.salle && <Badge variant="outline" className="text-xs">{showFiche.matiere.salle.nom}</Badge>}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => window.print()}><Printer className="w-4 h-4 mr-2" />Imprimer</Button>
            <Button onClick={() => setShowFiche(null)}>Fermer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
