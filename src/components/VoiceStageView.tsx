import { useEffect, useRef, useState } from 'react';
import {
  Mic,
  Square,
  Volume2,
  Send,
  AlertCircle,
  Loader2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { VOICE_LANGUAGES, VOICE_STAGE_IMAGE } from '../data/scholarships';
import type {
  ScholarshipScheme,
  StudentProfile,
  VoiceLanguageCode,
  VoiceTurn,
} from '../types';
import { startWavRecording, type WavRecorderHandle } from '../utils/wavRecorder';

interface VoiceStageViewProps {
  profile: StudentProfile;
  schemes: ScholarshipScheme[];
  preferredLanguage: VoiceLanguageCode;
  onChangeLanguage: (code: VoiceLanguageCode) => void;
  onOpenSchemeById: (id: string) => void;
}

export function VoiceStageView({
  profile,
  schemes,
  preferredLanguage,
  onChangeLanguage,
  onOpenSchemeById,
}: VoiceStageViewProps) {
  const [question, setQuestion] = useState('');
  const [turns, setTurns] = useState<VoiceTurn[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [busyStep, setBusyStep] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [expandedSpeechIds, setExpandedSpeechIds] = useState<Record<string, boolean>>({});
  const [playingTurnId, setPlayingTurnId] = useState<string | null>(null);

  const recorderRef = useRef<WavRecorderHandle | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const activeLang =
    VOICE_LANGUAGES.find((l) => l.code === preferredLanguage) ?? VOICE_LANGUAGES[0];

  useEffect(() => {
    return () => {
      recorderRef.current?.cancel();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const playBase64Audio = async (base64: string, turnId: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    const audio = new Audio(`data:audio/wav;base64,${base64}`);
    audioRef.current = audio;
    setPlayingTurnId(turnId);
    audio.onended = () => setPlayingTurnId(null);
    audio.onerror = () => {
      setPlayingTurnId(null);
      setErrorBanner('Audio playback failed in the browser for the returned WAV clip.');
    };
    try {
      await audio.play();
    } catch (err) {
      setPlayingTurnId(null);
      setErrorBanner(
        err instanceof Error
          ? `Audio playback was blocked: ${err.message}`
          : 'Click Play Audio again to hear the synthesized voice.'
      );
    }
  };

  const synthesizeSpeech = async (
    speechText: string,
    languageCode: VoiceLanguageCode,
    speaker: string,
    turnId: string
  ) => {
    setBusyStep('Synthesizing speech via Sarvam bulbul:v3…');
    try {
      const res = await fetch('/api/sarvam/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: speechText,
          language_code: languageCode,
          speaker,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const message = data?.error || `Sarvam TTS failed (HTTP ${res.status}).`;
        setTurns((prev) =>
          prev.map((t) => (t.id === turnId ? { ...t, ttsError: message } : t))
        );
        setErrorBanner(message);
        return;
      }
      setTurns((prev) =>
        prev.map((t) =>
          t.id === turnId
            ? { ...t, audioBase64: data.audioBase64, ttsError: null }
            : t
        )
      );
      if (data.audioBase64) {
        await playBase64Audio(data.audioBase64, turnId);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error calling Sarvam TTS.';
      setTurns((prev) =>
        prev.map((t) => (t.id === turnId ? { ...t, ttsError: message } : t))
      );
      setErrorBanner(message);
    } finally {
      setBusyStep(null);
    }
  };

  const handleRunDemo = async (code: VoiceLanguageCode) => {
    onChangeLanguage(code);
    setErrorBanner(null);
    setBusyStep(`Loading ${VOICE_LANGUAGES.find((l) => l.code === code)?.name} voice demo…`);

    try {
      const res = await fetch('/api/sarvam/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ languageCode: code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data?.error || `Demo request failed (HTTP ${res.status}).`);
        return;
      }

      const turnId = `turn-${Date.now()}`;
      const newTurn: VoiceTurn = {
        id: turnId,
        timestamp: new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        languageCode: data.languageCode,
        languageName: data.languageName,
        speaker: data.speaker,
        query: data.query,
        displayText: data.displayText,
        speechText: data.speechText,
        matchedSchemeIds: ['ap-jvd', 'ap-vasathi', 'central-sector-merit'],
        suggestedFollowUps: data.suggestedFollowUps ?? [],
        audioBase64: data.audioBase64,
        ttsError: data.ttsError,
        source: 'demo',
      };

      setTurns((prev) => [newTurn, ...prev]);

      if (data.ttsError) {
        setErrorBanner(
          `Display & native scripts loaded, but Sarvam TTS returned an error: ${data.ttsError}`
        );
      } else if (data.audioBase64) {
        await playBase64Audio(data.audioBase64, turnId);
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to reach demo endpoint.');
    } finally {
      setBusyStep(null);
    }
  };

  const askAssistant = async (queryText: string, langCode: VoiceLanguageCode) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;
    setErrorBanner(null);
    setBusyStep('Generating romanized display & native speech scripts…');

    try {
      const res = await fetch('/api/voice/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: trimmed,
          languageCode: langCode,
          studentProfile: {
            fullName: profile.fullName,
            state: profile.state,
            category: profile.category,
            educationLevel: profile.educationLevel,
            courseName: profile.courseName,
            courseYear: profile.courseYear,
            percentage: profile.percentage,
            annualIncome: profile.annualIncome,
            gender: profile.gender,
            hostelResident: profile.hostelResident,
          },
          scholarshipsSummary: schemes.map((s) => ({
            id: s.id,
            title: s.title,
            state: s.state,
            categoryType: s.categoryType,
            eligibleCategories: s.eligibleCategories,
            educationLevels: s.educationLevels,
            maxAnnualIncome: s.maxAnnualIncome,
            minPercentage: s.minPercentage,
            annualAmount: s.annualAmount,
            deadline: s.deadline,
            portalUrl: s.portalUrl,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data?.error || `Assistant call failed (HTTP ${res.status}).`);
        setBusyStep(null);
        return;
      }

      const turnId = `turn-${Date.now()}`;
      const newTurn: VoiceTurn = {
        id: turnId,
        timestamp: new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        languageCode: data.languageCode,
        languageName: data.languageName,
        speaker: data.speaker,
        query: trimmed,
        displayText: data.displayText,
        speechText: data.speechText,
        matchedSchemeIds: data.matchedSchemeIds ?? [],
        suggestedFollowUps: data.suggestedFollowUps ?? [],
        source: 'live',
      };

      setTurns((prev) => [newTurn, ...prev]);
      setQuestion('');

      await synthesizeSpeech(data.speechText, data.languageCode, data.speaker, turnId);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to reach assistant endpoint.');
      setBusyStep(null);
    }
  };

  const handleMicToggle = async () => {
    setErrorBanner(null);

    if (isRecording && recorderRef.current) {
      setIsRecording(false);
      setMicLevel(0);
      setBusyStep('Encoding WAV and transcribing via Sarvam saaras:v4…');

      try {
        const wavBlob = await recorderRef.current.stop();
        recorderRef.current = null;

        const formData = new FormData();
        formData.append('file', wavBlob, 'question.wav');
        formData.append('language_code', preferredLanguage);

        const sttRes = await fetch('/api/sarvam/stt', {
          method: 'POST',
          body: formData,
        });
        const sttData = await sttRes.json();

        if (!sttRes.ok) {
          setErrorBanner(sttData?.error || `Sarvam STT failed (HTTP ${sttRes.status}).`);
          setBusyStep(null);
          return;
        }

        const transcript = (sttData.transcript ?? '').trim();
        if (!transcript) {
          setErrorBanner('Sarvam saaras:v4 heard silence or could not transcribe the clip. Please try again.');
          setBusyStep(null);
          return;
        }

        setQuestion(transcript);
        await askAssistant(transcript, preferredLanguage);
      } catch (err) {
        setErrorBanner(err instanceof Error ? err.message : 'Failed to process recorded audio.');
        setBusyStep(null);
      }
      return;
    }

    try {
      const handle = await startWavRecording((level) => setMicLevel(level));
      recorderRef.current = handle;
      setIsRecording(true);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not open microphone.');
    }
  };

  const toggleSpeechScript = (id: string) => {
    setExpandedSpeechIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Dramatic Royal Voice Pavilion Header */}
      <section className="relative overflow-hidden rounded-2xl bg-emerald-deep text-parchment min-h-[300px] flex flex-col justify-between p-6 sm:p-10">
        <img
          src={VOICE_STAGE_IMAGE}
          alt="Emerald and antique brass royal acoustic pavilion"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-emerald-deep/95 via-emerald-deep/80 to-emerald-deep/55"
        />

        <div className="relative z-10 space-y-3 max-w-2xl">
          <p className="text-xs font-medium text-gold-bright">
            Voice AI Stage · Sarvam saaras:v4 STT &amp; bulbul:v3 TTS
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold leading-tight">
            Speak in 7 Indian languages
          </h1>
          <p className="text-sm text-parchment/85 leading-relaxed">
            Every reply returns two separate scripts: friendly romanized text (Tenglish, Hinglish,
            Tanglish) on screen, and pure native script sent exclusively to Sarvam AI voice
            synthesis.
          </p>
        </div>

        {/* Language Selector & One-Tap Demos */}
        <div className="relative z-10 pt-6 space-y-2.5">
          <p className="text-xs text-parchment/75">One-tap voice demos across all 7 languages:</p>
          <div className="flex flex-wrap gap-2">
            {VOICE_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                disabled={Boolean(busyStep) || isRecording}
                onClick={() => void handleRunDemo(lang.code)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap royal-focus disabled:opacity-50 ${
                  preferredLanguage === lang.code
                    ? 'bg-gold-bright text-emerald-deep border-gold-bright font-semibold'
                    : 'bg-emerald-deep/65 text-parchment border-parchment/30 hover:bg-parchment/15'
                }`}
              >
                {lang.name} · <span className="script-indic">{lang.nativeLabel}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Honest Error Display */}
      {errorBanner && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-900 rounded-xl p-4 flex items-start gap-3 text-sm"
        >
          <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">Voice / API Message</p>
            <p className="leading-relaxed break-words">{errorBanner}</p>
          </div>
        </div>
      )}

      {/* Mic & Text Input Stage */}
      <section className="bg-white border border-parchment-line rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-gold-royal font-medium">
              Active Language: {activeLang.name} ({activeLang.code}) · {activeLang.romanLabel}
            </p>
            <h2 className="font-display text-xl font-semibold text-emerald-royal mt-0.5">
              Record a WAV Question or Type Below
            </h2>
          </div>

          <button
            type="button"
            disabled={Boolean(busyStep)}
            onClick={() => void handleMicToggle()}
            className={`inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 royal-focus disabled:opacity-50 ${
              isRecording
                ? 'bg-red-700 text-white hover:bg-red-800'
                : 'bg-emerald-royal text-parchment hover:bg-emerald-mid'
            }`}
          >
            {isRecording ? (
              <>
                <Square className="w-4 h-4 fill-current" />
                Stop &amp; Transcribe
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                Start Recording ({activeLang.name})
              </>
            )}
          </button>
        </div>

        {/* Live Recording Amplitude Bar */}
        {isRecording && (
          <div className="bg-parchment-deep/70 rounded-xl px-4 py-3 flex items-center gap-4">
            <span className="text-xs font-semibold text-red-700 whitespace-nowrap">
              Recording WAV (16kHz)…
            </span>
            <div className="flex-1 h-2 bg-parchment-line rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-royal transition-all duration-75"
                style={{ width: `${Math.max(6, Math.round(micLevel * 100))}%` }}
              />
            </div>
          </div>
        )}

        {/* Busy indicator */}
        {busyStep && (
          <div className="bg-emerald-soft text-emerald-deep rounded-xl px-4 py-3 flex items-center gap-2.5 text-sm">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <span>{busyStep}</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void askAssistant(question, preferredLanguage);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={activeLang.sampleQuestion}
            className="flex-1 px-4 py-3 text-sm bg-parchment/50 border border-parchment-line rounded-xl text-ink placeholder:text-ink-muted/75 royal-focus"
          />
          <button
            type="submit"
            disabled={Boolean(busyStep) || isRecording || !question.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-gold-royal text-white rounded-xl hover:bg-emerald-royal transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 royal-focus"
          >
            <Send className="w-4 h-4" />
            Ask &amp; Speak
          </button>
        </form>
      </section>

      {/* Conversation Turns */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-semibold text-emerald-royal">
            Transcript &amp; Dual-Script Responses
          </h3>
          {turns.length > 0 && (
            <button
              type="button"
              onClick={() => setTurns([])}
              className="text-xs text-ink-muted hover:text-emerald-royal"
            >
              Clear history
            </button>
          )}
        </div>

        {turns.length === 0 ? (
          <div className="bg-white border border-parchment-line rounded-2xl p-10 text-center space-y-2">
            <Volume2 className="w-6 h-6 text-gold-royal mx-auto" />
            <p className="font-display text-lg text-emerald-royal">
              Tap any of the 7 language demos above to begin
            </p>
            <p className="text-sm text-ink-muted max-w-md mx-auto">
              You’ll see the friendly romanized reply immediately, inspect the pure native script
              sent to TTS, and hear Sarvam bulbul:v3 voice playback.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {turns.map((turn) => {
              const isExpanded = Boolean(expandedSpeechIds[turn.id]);
              return (
                <article
                  key={turn.id}
                  className="bg-white border border-parchment-line rounded-2xl p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-parchment-line pb-3">
                    <p className="text-xs text-ink-muted">
                      <span className="font-semibold text-emerald-royal">{turn.languageName}</span>{' '}
                      · {turn.languageCode} · Speaker: {turn.speaker} ·{' '}
                      {turn.source === 'demo' ? 'One-tap Demo' : 'Live Query'} ·{' '}
                      <span className="tabular-nums">{turn.timestamp}</span>
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        if (turn.audioBase64) {
                          void playBase64Audio(turn.audioBase64, turn.id);
                        } else {
                          void synthesizeSpeech(
                            turn.speechText,
                            turn.languageCode,
                            turn.speaker,
                            turn.id
                          );
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-emerald-royal text-parchment rounded-lg hover:bg-emerald-mid transition-colors royal-focus"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      {playingTurnId === turn.id
                        ? 'Playing…'
                        : turn.audioBase64
                          ? 'Replay Native Audio'
                          : 'Synthesize Native Audio'}
                    </button>
                  </div>

                  <p className="text-xs font-medium text-gold-royal">
                    Question: <span className="text-ink font-normal">{turn.query}</span>
                  </p>

                  {/* displayText — Tenglish / Romanized */}
                  <div className="space-y-1">
                    <p className="text-[11px] font-medium text-ink-muted">
                      On-Screen Romanized Display (displayText)
                    </p>
                    <p className="text-base text-ink leading-relaxed">{turn.displayText}</p>
                  </div>

                  {turn.ttsError && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      Sarvam TTS note: {turn.ttsError}
                    </p>
                  )}

                  {/* Collapsible pure native script speechText sent strictly to TTS */}
                  <div className="border border-parchment-line rounded-xl bg-parchment/45">
                    <button
                      type="button"
                      onClick={() => toggleSpeechScript(turn.id)}
                      className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-medium text-emerald-royal hover:bg-parchment-deep/60 rounded-xl transition-colors"
                    >
                      <span>Pure Native Script sent only to TTS (speechText)</span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                    {isExpanded && (
                      <p className="px-4 pb-4 pt-1 text-sm text-ink leading-relaxed script-indic">
                        {turn.speechText}
                      </p>
                    )}
                  </div>

                  {/* Matched Schemes quick links */}
                  {turn.matchedSchemeIds.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-xs text-ink-muted">Referenced schemes:</span>
                      {turn.matchedSchemeIds.map((id) => {
                        const scheme = schemes.find((s) => s.id === id);
                        if (!scheme) return null;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => onOpenSchemeById(id)}
                            className="text-xs font-medium text-emerald-royal underline underline-offset-4 hover:text-gold-royal"
                          >
                            {scheme.title.split('(')[0].trim()}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Follow-up suggestions */}
                  {turn.suggestedFollowUps.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-parchment-line">
                      {turn.suggestedFollowUps.map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => void askAssistant(f, turn.languageCode)}
                          className="px-3 py-1.5 text-xs text-emerald-royal bg-parchment-deep/70 rounded-lg hover:bg-parchment-deep transition-colors"
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
