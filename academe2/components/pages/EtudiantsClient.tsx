'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, Printer, AlertCircle, Phone, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn, formatDate } from '@/lib/utils'

function noteVariant(m: number | null) {
  if (m === null) return 'outline'
  if (m >= 14) return 'success'
  if (m >= 10) return 'warning'
  return 'destructive'
}

export function EtudiantsClient({ role, session }: { role: string; session: any }) {
  const [etudiants, setEtudiants] = useState<any[]>([])
  const [colleges, setColleges] = useState<any[]>([])
  const [matieres, setMatieres] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [showDetail, setShowDetail] = useState<any>(null)
  const [form, setForm] = useState({
    nom: '', prenom: '', tel: '', mail: '', matricule: '',
    anneeEntree: new Date().getFullYear().toString(),
    dateNaissance: '', collegeId: '', password: ''
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const canManage = ['ADMIN', 'CHEF_DEPARTEMENT'].includes(role)
  const isEtudiant = role === 'ETUDIANT'

  useEffect(() => { fetchAll() }, [])

  async function fetchAll() {
    const [ets, cols, mats] = await Promise.all([
      fetch('/api/etudiants').then(r => r.json()),
      fetch('/api/colleges').then(r => r.json()),
      fetch('/api/matieres').then(r => r.json()),
    ])
    setEtudiants(ets)
    setColleges(cols)
    setMatieres(mats)
    setLoading(false)
  }

  const filtered = etudiants.filter(e =>
    `${e.nom} ${e.prenom} ${e.mail} ${e.matricule} ${e.college?.nom}`.toLowerCase().includes(search.toLowerCase())
  )

  async function handleSubmit() {
    const required = ['nom', 'prenom', 'mail', 'matricule', 'anneeEntree', 'collegeId']
    for (const f of required) {
      if (!(form as any)[f]) { setError(`Champ requis: ${f}`); return }
    }
    setSaving(true); setError('')
    const res = await fetch('/api/etudiants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
    if (res.ok) { setShowForm(false); fetchAll() }
    else { const d = await res.json(); setError(d.error || 'Erreur') }
    setSaving(false)
  }

  function getMatieresNonNotees(etu: any) {
    const notedIds = etu.notes.map((n: any) => n.matiere.id)
    return matieres.filter(m => !notedIds.includes(m.id))
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-5">
      <div className="flex items-center justify-between animate-fade-up">
        <div>
          <h1 className="font-display text-2xl italic">
            {isEtudiant ? 'Mon Dossier' : 'Gestion des Étudiants'}
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {isEtudiant ? 'Vos informations et résultats académiques' : `${etudiants.length} étudiant${etudiants.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        {canManage && (
          <Button onClick={() => { setShowForm(true); setError('') }} className="gap-2">
            <Plus className="w-4 h-4" /> Inscrire
          </Button>
        )}
      </div>

      {!isEtudiant && (
        <div className="relative animate-fade-up" style={{ animationDelay: '100ms', animationFillMode: 'both' }}>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Rechercher un étudiant..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      )}

      <div className="rounded-xl border border-border bg-card overflow-hidden animate-fade-up" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
        {loading ? (
          <div className="p-8 text-center text-muted-foreground text-sm">Chargement...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground text-sm">Aucun étudiant trouvé</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/40">
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Étudiant</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">Contact</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Collège</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Entrée</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Moyenne</th>
                <th className="px-4 py-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(etu => (
                <tr key={etu.id} className="table-row-hover transition-colors cursor-pointer group" onClick={() => setShowDetail(etu)}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-violet-500/15 flex items-center justify-center text-xs font-bold text-violet-400 shrink-0">
                        {etu.prenom[0]}{etu.nom[0]}
                      </div>
                      <div>
                        <p className="font-medium">{etu.prenom} {etu.nom}</p>
                        <p className="text-xs text-muted-foreground font-mono">{etu.matricule}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <p className="text-muted-foreground truncate max-w-[180px] text-xs">{etu.mail}</p>
                    {etu.tel && <p className="text-muted-foreground text-xs">{etu.tel}</p>}
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-sm text-muted-foreground">{etu.college?.nom}</td>
                  <td className="px-4 py-3 hidden lg:table-cell"><span className="font-mono text-sm">{etu.anneeEntree}</span></td>
                  <td className="px-4 py-3">
                    {etu.moyenne !== null && etu.moyenne !== undefined ? (
                      <Badge variant={noteVariant(etu.moyenne) as any} className="font-mono">
                        {etu.moyenne.toFixed(2)}/20
                      </Badge>
                    ) : <span className="text-xs text-muted-foreground">Non noté</span>}
                  </td>
                  <td className="px-4 py-3">
                    <Button variant="ghost" size="icon"
                      className="opacity-0 group-hover:opacity-100 h-7 w-7 text-muted-foreground transition-opacity"
                      onClick={e => { e.stopPropagation(); setShowDetail(etu) }}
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

      {/* Add */}
      {canManage && (
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle>Inscription d'un étudiant</DialogTitle>
              <DialogDescription>Un compte de connexion sera créé automatiquement.</DialogDescription>
            </DialogHeader>
            <div className="space-y-3 py-2 max-h-[60vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label>Prénom *</Label><Input value={form.prenom} onChange={e => setForm(f => ({ ...f, prenom: e.target.value }))} /></div>
                <div className="space-y-1.5"><Label>Nom *</Label><Input value={form.nom} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))} /></div>
              </div>
              <div className="space-y-1.5"><Label>Matricule *</Label><Input className="font-mono" placeholder="ETU-2024-001" value={form.matricule} onChange={e => setForm(f => ({ ...f, matricule: e.target.value }))} /></div>
              <div className="space-y-1.5"><Label>Email *</Label><Input type="email" value={form.mail} onChange={e => setForm(f => ({ ...f, mail: e.target.value }))} /></div>
              <div className="space-y-1.5"><Label>Mot de passe initial</Label><Input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="changeme123 (par défaut)" /></div>
              <div className="space-y-1.5"><Label>Téléphone</Label><Input value={form.tel} onChange={e => setForm(f => ({ ...f, tel: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label>Année d'entrée *</Label><Input type="number" value={form.anneeEntree} onChange={e => setForm(f => ({ ...f, anneeEntree: e.target.value }))} /></div>
                <div className="space-y-1.5"><Label>Date de naissance</Label><Input type="date" value={form.dateNaissance} onChange={e => setForm(f => ({ ...f, dateNaissance: e.target.value }))} /></div>
              </div>
              <div className="space-y-1.5">
                <Label>Collège *</Label>
                <Select value={form.collegeId} onValueChange={v => setForm(f => ({ ...f, collegeId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner un collège" /></SelectTrigger>
                  <SelectContent>{colleges.map(c => <SelectItem key={c.id} value={c.id}>{c.nom}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              {error && <p className="text-destructive text-sm flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5" />{error}</p>}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowForm(false)}>Annuler</Button>
              <Button onClick={handleSubmit} disabled={saving}>{saving ? 'Enregistrement...' : 'Inscrire'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Dossier Detail */}
      <Dialog open={!!showDetail} onOpenChange={() => setShowDetail(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Dossier étudiant</DialogTitle></DialogHeader>
          {showDetail && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-secondary border border-border">
                <div className="w-12 h-12 rounded-full bg-violet-500/15 flex items-center justify-center text-lg font-bold text-violet-400">
                  {showDetail.prenom[0]}{showDetail.nom[0]}
                </div>
                <div>
                  <p className="font-semibold text-lg">{showDetail.prenom} {showDetail.nom}</p>
                  <p className="font-mono text-xs text-muted-foreground">{showDetail.matricule}</p>
                  <p className="text-xs text-muted-foreground">{showDetail.college?.nom} · Entrée {showDetail.anneeEntree}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                {showDetail.tel && (
                  <div className="p-2 rounded-lg bg-card border border-border space-y-0.5">
                    <p className="text-xs text-muted-foreground">Téléphone</p>
                    <p className="flex items-center gap-1"><Phone className="w-3 h-3 text-muted-foreground" />{showDetail.tel}</p>
                  </div>
                )}
                <div className="p-2 rounded-lg bg-card border border-border space-y-0.5">
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="flex items-center gap-1 truncate"><Mail className="w-3 h-3 text-muted-foreground shrink-0" />{showDetail.mail}</p>
                </div>
              </div>

              {/* Notes */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold">Notes ({showDetail.notes.length})</p>
                  {showDetail.moyenne !== null && showDetail.moyenne !== undefined && (
                    <Badge variant={noteVariant(showDetail.moyenne) as any} className="font-mono">
                      Moy. {showDetail.moyenne.toFixed(2)}/20
                    </Badge>
                  )}
                </div>
                {showDetail.notes.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Aucune note</p>
                ) : (
                  <div className="space-y-1.5">
                    {showDetail.notes.map((n: any) => (
                      <div key={n.id} className="flex items-center gap-3 text-sm">
                        <div className="flex-1 flex items-center justify-between px-3 py-2 rounded-lg bg-card border border-border">
                          <span>{n.matiere.nom}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1 bg-secondary rounded-full overflow-hidden">
                              <div className={cn("h-full rounded-full", n.valeur >= 14 ? "bg-emerald-500" : n.valeur >= 10 ? "bg-amber-500" : "bg-red-500")}
                                style={{ width: `${(n.valeur / 20) * 100}%` }} />
                            </div>
                            <Badge variant={noteVariant(n.valeur) as any} className="font-mono text-xs">{n.valeur}/20</Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Non notées */}
              {getMatieresNonNotees(showDetail).length > 0 && (
                <div className="p-3 rounded-lg border border-amber-500/30 bg-amber-500/5">
                  <p className="text-xs font-medium text-amber-400 flex items-center gap-1.5 mb-2">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Matières non notées ({getMatieresNonNotees(showDetail).length})
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {getMatieresNonNotees(showDetail).map((m: any) => (
                      <Badge key={m.id} variant="warning" className="text-xs">{m.nom}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => window.print()}><Printer className="w-4 h-4 mr-2" />Imprimer</Button>
            <Button onClick={() => setShowDetail(null)}>Fermer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
