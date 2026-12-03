'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import {
  CONFRONTATION_CARDS,
  DEFAULT_RESCUE_ACTIONS,
  RECOVERY_MILESTONES,
  type ConfrontationCard,
} from '@/lib/recovery-content';
import type { RecoveryLog, RecoveryTrack } from '@/lib/types';

interface LabViewProps {
  userId: string;
  todayStr: string;
  tracks: RecoveryTrack[];
  logs: RecoveryLog[];
  onTracksChange: React.Dispatch<React.SetStateAction<RecoveryTrack[]>>;
  onLogsChange: React.Dispatch<React.SetStateAction<RecoveryLog[]>>;
  onToast: (msg: string) => void;
}

const LAB_CATEGORIES = ['Pureza', 'Digital', 'Hábitos', 'Substâncias', 'Outro'];

function computeStreakParts(startedAtIso: string, nowMs: number) {
  const diffMs = Math.max(0, nowMs - new Date(startedAtIso).getTime());
  const totalHours = Math.floor(diffMs / 3600000);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  return { days, hours };
}

export function LabView({
  userId,
  todayStr,
  tracks,
  logs,
  onTracksChange,
  onLogsChange,
  onToast,
}: LabViewProps) {
  const supabase = createClient();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(
    () => tracks[0]?.id ?? null
  );
  const [activeTab, setActiveTab] = useState<'overview' | 'journal' | 'milestones'>(
    'overview'
  );
  const [cardIdx, setCardIdx] = useState(
    () => Math.floor(Date.now() / 3600000) % CONFRONTATION_CARDS.length
  );
  const [aiCard, setAiCard] = useState<ConfrontationCard | null>(null);
  const [loadingCard, setLoadingCard] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);

  // Create / Edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTrack, setEditingTrack] = useState<RecoveryTrack | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Pureza');
  const [whyStatement, setWhyStatement] = useState('');
  const [triggers, setTriggers] = useState('');
  const [replacementAction, setReplacementAction] = useState('');
  const [saving, setSaving] = useState(false);

  // Rescue SOS modal
  const [rescueOpen, setRescueOpen] = useState(false);
  const [rescueSeconds, setRescueSeconds] = useState(60);
  const [rescueCardIdx, setRescueCardIdx] = useState(0);
  const [rescueChecks, setRescueChecks] = useState<boolean[]>([false, false, false]);

  // Relapse honest modal
  const [relapseOpen, setRelapseOpen] = useState(false);
  const [relapseNote, setRelapseNote] = useState('');

  // Quick reflection
  const [reflectionText, setReflectionText] = useState('');

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!rescueOpen || rescueSeconds <= 0) return;
    const id = setTimeout(() => setRescueSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(id);
  }, [rescueOpen, rescueSeconds]);

  const activeTrack = useMemo(
    () => tracks.find((t) => t.id === selectedTrackId) ?? tracks[0] ?? null,
    [tracks, selectedTrackId]
  );

  const activeLogs = useMemo(
    () => (activeTrack ? logs.filter((l) => l.track_id === activeTrack.id) : []),
    [logs, activeTrack]
  );

  const activeCard = aiCard ?? CONFRONTATION_CARDS[cardIdx % CONFRONTATION_CARDS.length];

  async function handleNextConfrontation() {
    if (loadingCard) return;
    setLoadingCard(true);
    try {
      const days = activeTrack
        ? computeStreakParts(activeTrack.streak_started_at, Date.now()).days
        : 0;
      const res = await fetch('/api/lab/confrontation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trackTitle: activeTrack?.title,
          streakDays: days,
        }),
      });
      const data = await res.json();
      if (data && data.title && data.message) {
        setAiCard(data as ConfrontationCard);
      } else {
        setAiCard(null);
        setCardIdx((i) => (i + 1) % CONFRONTATION_CARDS.length);
      }
    } catch {
      setAiCard(null);
      setCardIdx((i) => (i + 1) % CONFRONTATION_CARDS.length);
    } finally {
      setLoadingCard(false);
    }
  }
  const rescueCard = CONFRONTATION_CARDS[rescueCardIdx % CONFRONTATION_CARDS.length];

  function openCreate(preset?: 'pureza' | 'redes') {
    setEditingTrack(null);
    if (preset === 'pureza') {
      setTitle('Pureza & Olhos');
      setCategory('Pureza');
      setWhyStatement(
        'Honrar a Deus com meu corpo e mente, ser um homem íntegro no secreto e fiel à minha família.'
      );
      setTriggers('Celular à noite no quarto, tédio, estresse, cansaço, solidão');
      setReplacementAction(
        'Deixar o celular na sala, lavar o rosto com água fria, fazer 20 flexões e orar o Salmo 51.'
      );
    } else if (preset === 'redes') {
      setTitle('Telas e redes sociais');
      setCategory('Digital');
      setWhyStatement('Recuperar meu tempo, foco e paz mental.');
      setTriggers('Ansiedade, procrastinação, pegar o celular ao acordar');
      setReplacementAction('Colocar o celular longe e ler 5 páginas ou caminhar.');
    } else {
      setTitle('');
      setCategory('Pureza');
      setWhyStatement('');
      setTriggers('');
      setReplacementAction('');
    }
    setModalOpen(true);
  }

  function openEdit(track: RecoveryTrack) {
    setEditingTrack(track);
    setTitle(track.title);
    setCategory(track.category);
    setWhyStatement(track.why_statement);
    setTriggers(track.triggers);
    setReplacementAction(track.replacement_action);
    setModalOpen(true);
  }

  function openRescue() {
    setRescueSeconds(60);
    setRescueCardIdx((i) => (i + 1) % CONFRONTATION_CARDS.length);
    setRescueChecks([false, false, false]);
    setRescueOpen(true);
  }

  async function handleSaveTrack(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      if (editingTrack) {
        const { data, error } = await supabase
          .from('recovery_tracks')
          .update({
            title: title.trim(),
            category,
            why_statement: whyStatement.trim(),
            triggers: triggers.trim(),
            replacement_action: replacementAction.trim(),
          })
          .eq('id', editingTrack.id)
          .select('*')
          .single();

        if (error || !data) {
          onToast('Erro ao atualizar frente.');
          return;
        }
        onTracksChange((prev) =>
          prev.map((t) => (t.id === editingTrack.id ? (data as RecoveryTrack) : t))
        );
        onToast('Frente atualizada!');
      } else {
        const { data, error } = await supabase
          .from('recovery_tracks')
          .insert({
            user_id: userId,
            title: title.trim(),
            category,
            why_statement: whyStatement.trim(),
            triggers: triggers.trim(),
            replacement_action: replacementAction.trim(),
          })
          .select('*')
          .single();

        if (error || !data) {
          onToast('Erro ao salvar frente.');
          return;
        }
        const created = data as RecoveryTrack;
        onTracksChange((prev) => [created, ...prev]);
        setSelectedTrackId(created.id);
        setActiveTab('overview');
        onToast('Frente iniciada! Um dia de cada vez.');
      }
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleDailyVictory(track: RecoveryTrack) {
    if (track.last_checkin_date === todayStr) {
      onToast('Vitória de hoje já registrada!');
      return;
    }
    const { days } = computeStreakParts(track.streak_started_at, Date.now());
    const nextBest = Math.max(track.best_streak_days, days);

    const { data: updated, error } = await supabase
      .from('recovery_tracks')
      .update({
        last_checkin_date: todayStr,
        best_streak_days: nextBest,
      })
      .eq('id', track.id)
      .select('*')
      .single();

    if (error || !updated) {
      onToast('Erro ao registrar vitória de hoje.');
      return;
    }

    onTracksChange((prev) =>
      prev.map((t) => (t.id === track.id ? (updated as RecoveryTrack) : t))
    );

    const { data: logRow } = await supabase
      .from('recovery_logs')
      .insert({
        user_id: userId,
        track_id: track.id,
        log_type: 'victory',
        note: `Dia limpo confirmado (${days}d na sequência).`,
      })
      .select('*')
      .single();

    if (logRow) onLogsChange((prev) => [logRow as RecoveryLog, ...prev]);
    onToast('Vitória de hoje confirmada! Continue firme.');
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification('Forja · +1 dia limpo 🔥', {
        body: `${days} dia(s) na sequência em "${track.title}". Não baixe a guarda.`,
      });
    }
  }

  async function handleOvercomeTemptation() {
    if (activeTrack) {
      const { data: logRow } = await supabase
        .from('recovery_logs')
        .insert({
          user_id: userId,
          track_id: activeTrack.id,
          log_type: 'temptation_overcome',
          note: 'Impulso vencido no Modo Resgate.',
        })
        .select('*')
        .single();
      if (logRow) onLogsChange((prev) => [logRow as RecoveryLog, ...prev]);
    }
    setRescueOpen(false);
    onToast('Você venceu esse impulso!');
  }

  async function handleConfirmRelapse(e: React.FormEvent) {
    e.preventDefault();
    if (!activeTrack) return;
    const { days } = computeStreakParts(activeTrack.streak_started_at, Date.now());
    const nextBest = Math.max(activeTrack.best_streak_days, days);
    const nowIso = new Date().toISOString();

    const { data: updated, error } = await supabase
      .from('recovery_tracks')
      .update({
        streak_started_at: nowIso,
        best_streak_days: nextBest,
        relapse_count: activeTrack.relapse_count + 1,
        last_checkin_date: null,
      })
      .eq('id', activeTrack.id)
      .select('*')
      .single();

    if (error || !updated) {
      onToast('Erro ao registrar recomeço.');
      return;
    }

    onTracksChange((prev) =>
      prev.map((t) => (t.id === activeTrack.id ? (updated as RecoveryTrack) : t))
    );

    const { data: logRow } = await supabase
      .from('recovery_logs')
      .insert({
        user_id: userId,
        track_id: activeTrack.id,
        log_type: 'relapse',
        note:
          relapseNote.trim() ||
          `Recomeço honesto após ${days} dia(s). Fechar a brecha hoje.`,
      })
      .select('*')
      .single();

    if (logRow) onLogsChange((prev) => [logRow as RecoveryLog, ...prev]);
    setRelapseOpen(false);
    setRelapseNote('');
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification('Forja · Sequência zerada ⚠️', {
        body: `Você caiu em "${activeTrack.title}". Levante agora: feche a brecha e recomece firme.`,
      });
    }
    onToast('Recomeço registrado. Levante e feche a brecha.');
  }

  async function handleDeleteTrack(id: string) {
    if (!confirm('Remover esta frente do Laboratório?')) return;
    const { error } = await supabase.from('recovery_tracks').delete().eq('id', id);
    if (error) {
      onToast('Erro ao remover frente.');
      return;
    }
    const remaining = tracks.filter((t) => t.id !== id);
    onTracksChange(remaining);
    onLogsChange((prev) => prev.filter((l) => l.track_id !== id));
    setSelectedTrackId(remaining[0]?.id ?? null);
    onToast('Removido do Laboratório');
  }

  async function handleAddReflection(e: React.FormEvent) {
    e.preventDefault();
    if (!reflectionText.trim() || !activeTrack) return;
    const { data, error } = await supabase
      .from('recovery_logs')
      .insert({
        user_id: userId,
        track_id: activeTrack.id,
        log_type: 'reflection',
        note: reflectionText.trim(),
      })
      .select('*')
      .single();
    if (error || !data) {
      onToast('Erro ao salvar registro.');
      return;
    }
    onLogsChange((prev) => [data as RecoveryLog, ...prev]);
    setReflectionText('');
    onToast('Registro salvo!');
  }

  const streak = activeTrack
    ? computeStreakParts(activeTrack.streak_started_at, nowMs)
    : { days: 0, hours: 0 };
  const nextMilestone =
    RECOVERY_MILESTONES.find((m) => m.days > streak.days) ??
    RECOVERY_MILESTONES[RECOVERY_MILESTONES.length - 1];
  const milestonePct = Math.min(
    100,
    Math.round((streak.days / nextMilestone.days) * 100)
  );
  const checkedToday = activeTrack?.last_checkin_date === todayStr;

  const encouragementPhrase = useMemo(() => {
    if (streak.days === 0) return 'Hoje é o primeiro passo. Deus está com você.';
    if (streak.days < 3) return 'Deus vê sua decisão no secreto. Continue firme.';
    if (streak.days < 7) return 'Deus está orgulhoso de você. Não baixe a guarda.';
    if (streak.days < 14) return 'Uma semana de honra. Sua mente está ficando mais limpa.';
    if (streak.days < 30) return 'Você está vencendo batalhas que ninguém vê. Siga firme.';
    return 'Homem de caráter e domínio próprio. Deus se alegra na sua fidelidade.';
  }, [streak.days]);

  // Atualiza o confronto automaticamente a cada 1 hora
  useEffect(() => {
    if (!activeTrack) return;
    const id = setInterval(() => {
      handleNextConfrontation();
    }, 3600000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTrack?.id]);

  return (
    <section className="lab-page">
      <div className="lab-compact-head">
        <h2 className="lab-compact-title">Fraquezas</h2>
        <div className="lab-head-actions">
          <button
            type="button"
            className="btn small lab-rescue-btn"
            onClick={openRescue}
          >
            <AlertTriangle size={13} />
            Resgate
          </button>
          <button
            type="button"
            className="btn secondary small"
            onClick={() => openCreate()}
          >
            ＋ Nova
          </button>
        </div>
      </div>

      {/* Front Selector (one front at a time) */}
      {tracks.length > 0 && (
        <div className="filter-row" style={{ marginBottom: 14 }}>
          {tracks.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`chip ${activeTrack?.id === t.id ? 'active' : ''}`}
              onClick={() => {
                setSelectedTrackId(t.id);
                setPlanOpen(false);
              }}
            >
              {t.title}
            </button>
          ))}
        </div>
      )}

      {activeTrack ? (
        <div className="lab-split">
          {/* Coluna 1: Placar Minimalista */}
          <div className="panel lab-hero-panel">
            <div className="lab-hero-top">
              <div>
                <span className="lab-hero-cat">{activeTrack.category}</span>
                <h2 className="lab-hero-title">{activeTrack.title}</h2>
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  type="button"
                  className="icon-mini-btn"
                  title="Editar"
                  onClick={() => openEdit(activeTrack)}
                >
                  ✎
                </button>
                <button
                  type="button"
                  className="icon-mini-btn"
                  title="Remover"
                  onClick={() => handleDeleteTrack(activeTrack.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="lab-hero-counter">
              <div className="lab-hero-days">
                <Flame size={22} style={{ color: 'var(--accent)' }} />
                <span>{streak.days}</span>
                <small>{streak.days === 1 ? 'dia' : 'dias'}</small>
              </div>
              <div className="lab-hero-meta">
                {streak.hours}h limpo · Recorde: {Math.max(activeTrack.best_streak_days, streak.days)}d
              </div>
              <div className="lab-hero-encouragement">
                {encouragementPhrase}
              </div>
            </div>

            <div className="progress-wrap" style={{ margin: '14px 0' }}>
              <div className="progress-label">
                <span>{nextMilestone.title}</span>
                <strong>{milestonePct}%</strong>
              </div>
              <div className="progress">
                <span style={{ width: `${milestonePct}%` }} />
              </div>
            </div>

            <div className="lab-hero-actions">
              <button
                type="button"
                className={`btn ${checkedToday ? 'secondary' : ''}`}
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => handleDailyVictory(activeTrack)}
              >
                <CheckCircle2 size={15} />
                {checkedToday ? 'Confirmado hoje' : 'Confirmar hoje'}
              </button>
              <button
                type="button"
                className="btn secondary"
                style={{ justifyContent: 'center' }}
                onClick={() => {
                  setRelapseNote('');
                  setRelapseOpen(true);
                }}
              >
                Registrar queda
              </button>
            </div>

            {(activeTrack.why_statement ||
              activeTrack.triggers ||
              activeTrack.replacement_action) && (
              <div style={{ marginTop: 12 }}>
                <button
                  type="button"
                  className="lab-expand-btn"
                  onClick={() => setPlanOpen((v) => !v)}
                >
                  <span>Plano de corte e gatilhos</span>
                  {planOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>
                {planOpen && (
                  <div style={{ marginTop: 8 }}>
                    {activeTrack.why_statement && (
                      <div className="lab-detail">
                        <strong>Meu porquê</strong>
                        <p>{activeTrack.why_statement}</p>
                      </div>
                    )}
                    {activeTrack.triggers && (
                      <div className="lab-detail">
                        <strong>Gatilhos</strong>
                        <p>{activeTrack.triggers}</p>
                      </div>
                    )}
                    {activeTrack.replacement_action && (
                      <div className="lab-detail">
                        <strong>Plano de fuga</strong>
                        <p>{activeTrack.replacement_action}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Coluna 2: Confronto sempre visível + Diário/Fases */}
          <div className="lab-side-col">
            <div className="lab-confront-panel">
              <div className="panel-head" style={{ marginBottom: 8 }}>
                <span className="tag high">{activeCard.pillar}</span>
                <button
                  type="button"
                  className="btn secondary small"
                  disabled={loadingCard}
                  onClick={handleNextConfrontation}
                >
                  <RefreshCw size={12} />
                  {loadingCard ? 'Gerando...' : 'Outro confronto'}
                </button>
              </div>
              <h2 className="lab-confront-title">{activeCard.title}</h2>
              <p className="lab-confront-body">{activeCard.message}</p>
              {activeCard.verse && (
                <p className="lab-confront-verse">{activeCard.verse}</p>
              )}
            </div>

            <div className="filter-row" style={{ marginBottom: 10 }}>
              <button
                type="button"
                className={`chip ${activeTab === 'journal' || activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('journal')}
              >
                Diário ({activeLogs.length})
              </button>
              <button
                type="button"
                className={`chip ${activeTab === 'milestones' ? 'active' : ''}`}
                onClick={() => setActiveTab('milestones')}
              >
                Fases (90d)
              </button>
            </div>

          {(activeTab === 'journal' || activeTab === 'overview') && (
            <div className="panel">
              <button
                type="button"
                className="lab-expand-btn"
                onClick={() => setJournalOpen((v) => !v)}
              >
                <span>Diário · {activeLogs.length} registro(s) (privado)</span>
                {journalOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
              {journalOpen && (
                <div style={{ marginTop: 12 }}>
                  <form onSubmit={handleAddReflection} className="lab-journal-form">
                    <input
                      type="text"
                      placeholder="Escreva uma oração, alerta ou compromisso..."
                      value={reflectionText}
                      onChange={(e) => setReflectionText(e.target.value)}
                    />
                    <button type="submit" className="btn small">
                      Registrar
                    </button>
                  </form>
                  <div className="task-list">
                {activeLogs.length ? (
                  activeLogs.slice(0, 15).map((log) => (
                    <div key={log.id} className="task" style={{ cursor: 'default' }}>
                      <span
                        className={`prio-kind-dot ${log.log_type === 'relapse' ? 'urgent' : ''
                          }`}
                      >
                        {log.log_type === 'victory'
                          ? '✓'
                          : log.log_type === 'temptation_overcome'
                            ? '◈'
                            : log.log_type === 'relapse'
                              ? '↻'
                              : '✎'}
                      </span>
                      <div>
                        <div className="task-title" style={{ fontSize: 13 }}>
                          {log.note || log.log_type}
                        </div>
                        <div className="task-meta">
                          {new Date(log.created_at).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty">
                    Nenhum registro nessa frente ainda.
                  </div>
                )}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'milestones' && (
            <div className="panel">
              <div className="panel-head">
                <h2>Fases da sua limpeza</h2>
              </div>
              <div className="task-list">
                {RECOVERY_MILESTONES.map((m) => (
                  <div key={m.days} className="task" style={{ cursor: 'default' }}>
                    <span
                      className={`prio-kind-dot ${streak.days >= m.days ? '' : 'prio-type'
                        }`}
                    >
                      {m.days}d
                    </span>
                    <div>
                      <div className="task-title">{m.title}</div>
                      <div className="task-meta">{m.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          </div>
        </div>
      ) : (
        <div className="panel">
          <div className="panel-head">
            <h2>Comece sua jornada de limpeza</h2>
          </div>
          <p className="muted" style={{ fontSize: 13, marginTop: 0 }}>
            Cadastre o hábito ou vício que você quer vencer para ativar o contador,
            plano de fuga e Modo Resgate.
          </p>
          <div className="lab-empty-actions">
            <button
              type="button"
              className="btn"
              onClick={() => openCreate('pureza')}
            >
              Iniciar plano: Pureza &amp; Olhos
            </button>
            <button
              type="button"
              className="btn secondary"
              onClick={() => openCreate('redes')}
            >
              Telas / Redes Sociais
            </button>
            <button
              type="button"
              className="btn secondary"
              onClick={() => openCreate()}
            >
              ＋ Cadastrar outro
            </button>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="modal">
            <div className="modal-head">
              <h2>{editingTrack ? 'Editar frente' : 'Nova frente de limpeza'}</h2>
              <button
                type="button"
                className="close"
                onClick={() => setModalOpen(false)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveTrack}>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="labTitle">O que vencer?</label>
                  <input
                    id="labTitle"
                    required
                    placeholder="Ex: Pureza & Olhos, Redes sociais..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="labCat">Área</label>
                  <select
                    id="labCat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {LAB_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field">
                <label htmlFor="labWhy">Seu porquê (Deus, família e caráter)</label>
                <textarea
                  id="labWhy"
                  rows={2}
                  placeholder="Por que você não aceita mais isso na sua vida?"
                  value={whyStatement}
                  onChange={(e) => setWhyStatement(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="labTriggers">Gatilhos</label>
                <input
                  id="labTriggers"
                  placeholder="Ex: Celular na cama, tédio, estresse..."
                  value={triggers}
                  onChange={(e) => setTriggers(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="labAction">Ação na hora da tentação</label>
                <textarea
                  id="labAction"
                  rows={2}
                  placeholder="Ex: Largar o celular na sala, lavar o rosto, orar..."
                  value={replacementAction}
                  onChange={(e) => setReplacementAction(e.target.value)}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn" disabled={saving}>
                  {saving ? 'Salvando...' : 'Salvar plano'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SOS Rescue Modal */}
      {rescueOpen && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRescueOpen(false);
          }}
        >
          <div className="modal" style={{ maxWidth: 520 }}>
            <div className="modal-head">
              <h2 style={{ color: 'var(--red)' }}>Modo Resgate · Pare agora</h2>
              <button
                type="button"
                className="close"
                onClick={() => setRescueOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="rescue-timer-box">
              <div>
                <strong>{rescueSeconds}s</strong>
                <span>
                  {rescueSeconds > 0
                    ? 'Respire fundo e tire a mão do celular. O impulso passa em minutos.'
                    : 'Sua mente desacelerou — saia desse ambiente agora.'}
                </span>
              </div>
              <button
                type="button"
                className="btn secondary small"
                onClick={() => setRescueSeconds(60)}
              >
                ↻ 60s
              </button>
            </div>

            <div className="panel lab-confront-panel" style={{ marginBottom: 12 }}>
              <div className="panel-head" style={{ marginBottom: 6 }}>
                <span className="tag high">{rescueCard.pillar}</span>
                <button
                  type="button"
                  className="btn secondary small"
                  onClick={() =>
                    setRescueCardIdx((i) => (i + 1) % CONFRONTATION_CARDS.length)
                  }
                >
                  Próximo
                </button>
              </div>
              <strong style={{ display: 'block', marginBottom: 4 }}>
                {rescueCard.title}
              </strong>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55 }}>
                {rescueCard.message}
              </p>
              {rescueCard.verse && (
                <p className="lab-confront-verse" style={{ marginTop: 6 }}>
                  {rescueCard.verse}
                </p>
              )}
            </div>

            {activeTrack?.why_statement && (
              <div className="lab-detail" style={{ marginBottom: 10 }}>
                <strong>Sua própria palavra</strong>
                <p>{activeTrack.why_statement}</p>
              </div>
            )}

            <div className="lab-detail" style={{ marginBottom: 12 }}>
              <strong>Corte imediato</strong>
              {[
                'Fechei a aba / bloqueei o conteúdo agora',
                'Saí do quarto / fui para um lugar visível',
                activeTrack?.replacement_action || DEFAULT_RESCUE_ACTIONS[2],
              ].map((label, idx) => (
                <label
                  key={label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 12.5,
                    marginTop: 6,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    className="check"
                    checked={rescueChecks[idx]}
                    onChange={(e) => {
                      const next = [...rescueChecks];
                      next[idx] = e.target.checked;
                      setRescueChecks(next);
                    }}
                  />
                  {label}
                </label>
              ))}
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn secondary"
                onClick={() => setRescueOpen(false)}
              >
                Fechar
              </button>
              <button
                type="button"
                className="btn"
                onClick={handleOvercomeTemptation}
              >
                Venci esse impulso ✓
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Honest Relapse Modal */}
      {relapseOpen && activeTrack && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRelapseOpen(false);
          }}
        >
          <div className="modal">
            <div className="modal-head">
              <h2>Recomeçar com verdade</h2>
              <button
                type="button"
                className="close"
                onClick={() => setRelapseOpen(false)}
              >
                ✕
              </button>
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.55, marginTop: 0 }}>
              Não esconda a queda e não use a graça para se acomodar. Identifique o que
              abriu a brecha e corte hoje mesmo.
            </p>
            <form onSubmit={handleConfirmRelapse}>
              <div className="field">
                <label htmlFor="relapseNote">
                  Qual foi a brecha? (ex: levei o celular para a cama)
                </label>
                <textarea
                  id="relapseNote"
                  rows={3}
                  placeholder="Anote para fechar essa porta hoje..."
                  value={relapseNote}
                  onChange={(e) => setRelapseNote(e.target.value)}
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => setRelapseOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn">
                  Zerar contador e recomeçar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
