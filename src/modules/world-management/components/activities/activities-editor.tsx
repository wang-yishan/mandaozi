"use client";

import { useState, useTransition } from "react";
import { useDragReorder } from "@/modules/world-management/hooks/use-drag-reorder";
import { AssetUploadField } from "../shared/asset-upload-field";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { CmsActivity, CmsQuest } from "@/modules/world-management/types/cms";
import { saveQuestsAdminAction } from "@/modules/world-management/server/actions";

const inputCls = "w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm";
const kinds = ["hanzi_recognition","vocabulary_matching","listening_comprehension","sentence_arrangement","dialogue_practice"] as const;
function move<T>(arr:T[],i:number,d:-1|1){const n=[...arr];const j=i+d;if(j<0||j>=n.length)return n;[n[i],n[j]]=[n[j],n[i]];return n;}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="font-semibold">{label}</span>
      {children}
    </label>
  );
}

function payloadId(activityId: string, prefix: "o" | "p", index: number) {
  return `${activityId}_${prefix}${index}`;
}

function defaultPayload(kind: string, activityId: string): any {
  const o1 = payloadId(activityId, "o", 1);
  const o2 = payloadId(activityId, "o", 2);
  const p1 = payloadId(activityId, "p", 1);
  switch (kind) {
    case "hanzi_recognition": return { targetHanzi: "你", pinyin: "nǐ", meaning: "you", options: [{id:o1,hanzi:"你",label:"you"},{id:o2,hanzi:"好",label:"good"}], correctOptionId: o1 };
    case "vocabulary_matching": return { pairs: [{id:p1,left:"你好",right:"hello"}] };
    case "listening_comprehension": return { audioText:"你好", audioUrl:"", audioLabel:"Listen", options:[{id:o1,label:"hello"},{id:o2,label:"bye"}], correctOptionId:o1, transcript:"" };
    case "sentence_arrangement": return { tokens:["你","好"], correctOrder:["你","好"], translation:"hello" };
    case "dialogue_practice": return { npcName:"NPC", npcAvatar:"🙂", npcLine:"你好", npcLineHanzi:"", npcLinePinyin:"", options:[{id:o1,text:"Hello",hanzi:"你好",pinyin:"Nǐ hǎo",isCorrect:true,responseFeedback:"Good"}] };
    default: return {};
  }
}

function newActivity(worldId: string, questId: string, objectiveId: string): CmsActivity {
  const id = `act-${crypto.randomUUID()}`;
  return {
    id, worldId, questId, objectiveId, kind: "hanzi_recognition", title: "New Activity", prompt: "Choose the correct answer", xp: 10,
    payload: defaultPayload("hanzi_recognition", id), feedbackCorrect: "Correct!", feedbackWrong: "Try again.", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  } as CmsActivity;
}

export function ActivitiesEditor({ worldId, initialQuests, initialActivities }: { worldId: string; initialQuests: CmsQuest[]; initialActivities: CmsActivity[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [items, setItems] = useState<CmsActivity[]>(initialActivities);
  const [msg, setMsg] = useState<string | null>(null);
  const drag = useDragReorder(items, setItems);
  const update = (id: string, patch: any) => setItems((p) => p.map((x) => x.id === id ? { ...x, ...patch } : x));
  const save = () => { setMsg(null); startTransition(async () => { try { await saveQuestsAdminAction(worldId, { quests: initialQuests, activities: items }); setMsg("Activities saved."); router.refresh(); } catch (e) { setMsg(e instanceof Error ? e.message : "Save failed"); } }); };

  const firstQuest = initialQuests[0];
  const firstObj = firstQuest?.objectives?.[0];

  return (
    <div className="space-y-4 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between gap-3"><p className="text-sm text-[var(--muted)]">{items.length} activity(ies)</p><button type="button" onClick={() => setItems((p) => [...p, newActivity(worldId, firstQuest?.id ?? "", firstObj?.id ?? "")])} className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2 text-sm font-semibold"><Plus size={16} /> Add Activity</button></div>
      <div className="space-y-3">{items.map((a: any, idx) => (
        <div key={a.id} {...drag.getDragProps(idx)} className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-3">
          <div className="flex items-center justify-between"><p className="text-sm font-bold">Activity {idx + 1} <span className="text-[var(--muted)]">({a.kind})</span></p><div className="flex gap-1"><button type="button" onClick={()=>setItems((p)=>move(p,idx,-1))} className="rounded-lg p-2 hover:bg-[var(--surface)]"><ArrowUp size={15}/></button><button type="button" onClick={()=>setItems((p)=>move(p,idx,1))} className="rounded-lg p-2 hover:bg-[var(--surface)]"><ArrowDown size={15}/></button><button type="button" onClick={() => setItems((p) => p.filter((x) => x.id !== a.id))} className="rounded-lg p-2 text-red-600 hover:bg-red-500/10"><Trash2 size={16} /></button></div></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title">
              <input className={inputCls} value={a.title} onChange={(e) => update(a.id, { title: e.target.value })} placeholder="Title" />
            </Field>
            <Field label="Kind">
              <select className={inputCls} value={a.kind} onChange={(e) => update(a.id, { kind: e.target.value, payload: defaultPayload(e.target.value, a.id) })}>{kinds.map((k) => <option key={k} value={k}>{k}</option>)}</select>
            </Field>
            <Field label="Quest">
              <select className={inputCls} value={a.questId} onChange={(e) => update(a.id, { questId: e.target.value })}><option value="">Select quest</option>{initialQuests.map((q) => <option key={q.id} value={q.id}>{q.title}</option>)}</select>
            </Field>
            <Field label="Objective">
              <select className={inputCls} value={a.objectiveId} onChange={(e) => update(a.id, { objectiveId: e.target.value })}><option value="">Select objective</option>{initialQuests.flatMap((q) => (q.objectives ?? []).map((o) => <option key={o.id} value={o.id}>{q.title}: {o.text}</option>))}</select>
            </Field>
          </div>
          <Field label="Prompt">
            <input className={inputCls} value={a.prompt} onChange={(e) => update(a.id, { prompt: e.target.value })} placeholder="Prompt" />
          </Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="XP">
              <input type="number" className={inputCls} value={a.xp} onChange={(e) => update(a.id, { xp: Number(e.target.value) })} />
            </Field>
            <Field label="Feedback Correct">
              <input className={inputCls} value={a.feedbackCorrect} onChange={(e) => update(a.id, { feedbackCorrect: e.target.value })} placeholder="Feedback correct" />
            </Field>
            <Field label="Feedback Wrong">
              <input className={inputCls} value={a.feedbackWrong} onChange={(e) => update(a.id, { feedbackWrong: e.target.value })} placeholder="Feedback wrong" />
            </Field>
          </div>

          <PayloadEditor activityId={a.id} kind={a.kind} payload={a.payload ?? {}} onChange={(payload) => update(a.id, { payload })} />
        </div>))}
      </div>
      {msg && <p className="text-sm text-[var(--muted)]">{msg}</p>}
      <button type="button" onClick={save} disabled={pending} className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{pending ? "Saving..." : "Save Activities"}</button>
    </div>
  );
}

function PayloadEditor({ activityId, kind, payload, onChange }: { activityId: string; kind: string; payload: any; onChange: (p: any) => void }) {
  const set = (patch: any) => onChange({ ...payload, ...patch });
  const nextId = (prefix: "o" | "p", items: any[]) => {
    const nums = items.map((it: any) => {
      const m = String(it.id ?? "").match(/_(?:o|p)(\d+)$/);
      return m ? Number(m[1]) : 0;
    });
    return payloadId(activityId, prefix, Math.max(0, ...nums) + 1);
  };
  if (kind === "hanzi_recognition") {
    const options = payload.options ?? [];
    return (
      <div className="rounded-xl border border-[var(--line)] p-3 space-y-3">
        <p className="text-sm font-semibold">Hanzi Recognition Payload</p>
        <div className="grid gap-2 sm:grid-cols-3">
          <Field label="Target Hanzi"><input className={inputCls} value={payload.targetHanzi ?? ""} onChange={(e)=>set({targetHanzi:e.target.value})} placeholder="Target Hanzi" /></Field>
          <Field label="Pinyin"><input className={inputCls} value={payload.pinyin ?? ""} onChange={(e)=>set({pinyin:e.target.value})} placeholder="Pinyin" /></Field>
          <Field label="Meaning"><input className={inputCls} value={payload.meaning ?? ""} onChange={(e)=>set({meaning:e.target.value})} placeholder="Meaning" /></Field>
        </div>
        <Field label="Correct Option ID">
          <select className={inputCls} value={payload.correctOptionId ?? ""} onChange={(e)=>set({correctOptionId:e.target.value})}>
            <option value="">Select correct option</option>
            {options.map((o: any) => (
              <option key={o.id} value={o.id}>{o.id}{o.label ? ` — ${o.label}` : o.hanzi ? ` — ${o.hanzi}` : ""}</option>
            ))}
          </select>
        </Field>
        <div className="space-y-2">
          <div className="flex justify-between"><span className="text-xs font-semibold">Options</span><button type="button" className="text-xs text-[var(--primary)]" onClick={()=>set({options:[...options,{id:nextId("o", options),hanzi:"",label:""}]})}>+ Add</button></div>
          {options.map((o:any, i:number)=>(
            <div key={o.id||i} className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
              <Field label="ID"><input className={`${inputCls} bg-[var(--bg)] text-[var(--muted)]`} value={o.id} readOnly placeholder="ID"/></Field>
              <Field label="Hanzi"><input className={inputCls} value={o.hanzi} onChange={(e)=>{const next=[...options]; next[i]={...o,hanzi:e.target.value}; set({options:next});}} placeholder="Hanzi"/></Field>
              <Field label="Label"><input className={inputCls} value={o.label} onChange={(e)=>{const next=[...options]; next[i]={...o,label:e.target.value}; set({options:next});}} placeholder="Label"/></Field>
              <button type="button" onClick={()=>set({options:options.filter((_:any,idx:number)=>idx!==i)})} className="self-end rounded-lg p-2 text-red-600"><Trash2 size={14}/></button>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (kind === "vocabulary_matching") {
    const pairs = payload.pairs ?? [];
    return (
      <div className="rounded-xl border border-[var(--line)] p-3 space-y-3">
        <div className="flex justify-between"><p className="text-sm font-semibold">Vocabulary Pairs</p><button type="button" className="text-xs text-[var(--primary)]" onClick={()=>set({pairs:[...pairs,{id:nextId("p", pairs),left:"",right:""}]})}>+ Add</button></div>
        {pairs.map((p:any,i:number)=>(
          <div key={p.id||i} className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
            <Field label="ID"><input className={`${inputCls} bg-[var(--bg)] text-[var(--muted)]`} value={p.id} readOnly placeholder="ID"/></Field>
            <Field label="Left"><input className={inputCls} value={p.left} onChange={(e)=>{const next=[...pairs]; next[i]={...p,left:e.target.value}; set({pairs:next});}} placeholder="Left"/></Field>
            <Field label="Right"><input className={inputCls} value={p.right} onChange={(e)=>{const next=[...pairs]; next[i]={...p,right:e.target.value}; set({pairs:next});}} placeholder="Right"/></Field>
            <button type="button" onClick={()=>set({pairs:pairs.filter((_:any,idx:number)=>idx!==i)})} className="self-end rounded-lg p-2 text-red-600"><Trash2 size={14}/></button>
          </div>
        ))}
      </div>
    );
  }
  if (kind === "listening_comprehension") {
    const options = payload.options ?? [];
    return (
      <div className="rounded-xl border border-[var(--line)] p-3 space-y-3">
        <p className="text-sm font-semibold">Listening Payload</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="Audio Text / TTS Fallback"><input className={inputCls} value={payload.audioText??""} onChange={(e)=>set({audioText:e.target.value})} placeholder="Audio text / TTS fallback"/></Field>
          <Field label="Audio Label"><input className={inputCls} value={payload.audioLabel??""} onChange={(e)=>set({audioLabel:e.target.value})} placeholder="Audio label"/></Field>
        </div>
        <label className="block space-y-1 text-sm"><span className="font-semibold">Audio URL (optional, mp3/wav)</span><div className="flex gap-2"><input className={inputCls} value={payload.audioUrl??""} onChange={(e)=>set({audioUrl:e.target.value})} placeholder="https://...audio.mp3"/><AssetUploadField folder="world-assets/audio" label="Upload audio" accept="audio/*" onUploaded={(url)=>set({audioUrl:url})} /></div></label>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="Correct Option ID">
            <select className={inputCls} value={payload.correctOptionId ?? ""} onChange={(e)=>set({correctOptionId:e.target.value})}>
              <option value="">Select correct option</option>
              {options.map((o: any) => (
                <option key={o.id} value={o.id}>{o.id}{o.label ? ` — ${o.label}` : o.hanzi ? ` — ${o.hanzi}` : ""}</option>
              ))}
            </select>
          </Field>
          <Field label="Transcript (optional)"><input className={inputCls} value={payload.transcript??""} onChange={(e)=>set({transcript:e.target.value})} placeholder="Transcript (optional)"/></Field>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between"><span className="text-xs font-semibold">Options</span><button type="button" className="text-xs text-[var(--primary)]" onClick={()=>set({options:[...options,{id:nextId("o", options),label:""}]})}>+ Add</button></div>
          {options.map((o:any,i:number)=>(
            <div key={o.id||i} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
              <Field label="ID"><input className={`${inputCls} bg-[var(--bg)] text-[var(--muted)]`} value={o.id} readOnly placeholder="ID"/></Field>
              <Field label="Label"><input className={inputCls} value={o.label} onChange={(e)=>{const next=[...options]; next[i]={...o,label:e.target.value}; set({options:next});}} placeholder="Label"/></Field>
              <button type="button" onClick={()=>set({options:options.filter((_:any,idx:number)=>idx!==i)})} className="self-end rounded-lg p-2 text-red-600"><Trash2 size={14}/></button>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (kind === "sentence_arrangement") {
    return (
      <div className="rounded-xl border border-[var(--line)] p-3 space-y-3">
        <p className="text-sm font-semibold">Sentence Arrangement Payload</p>
        <Field label="Tokens (comma separated)"><input className={inputCls} value={(payload.tokens??[]).join(", ")} onChange={(e)=>set({tokens:e.target.value.split(",").map((s:string)=>s.trim()).filter(Boolean)})} /></Field>
        <Field label="Correct Order (comma separated)"><input className={inputCls} value={(payload.correctOrder??[]).join(", ")} onChange={(e)=>set({correctOrder:e.target.value.split(",").map((s:string)=>s.trim()).filter(Boolean)})} /></Field>
        <Field label="Translation"><input className={inputCls} value={payload.translation??""} onChange={(e)=>set({translation:e.target.value})} placeholder="Translation" /></Field>
      </div>
    );
  }
  if (kind === "dialogue_practice") {
    const options = payload.options ?? [];
    return (
      <div className="rounded-xl border border-[var(--line)] p-3 space-y-3">
        <p className="text-sm font-semibold">Dialogue Practice Payload</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="NPC Name"><input className={inputCls} value={payload.npcName??""} onChange={(e)=>set({npcName:e.target.value})} placeholder="NPC name"/></Field>
          <Field label="NPC Avatar"><input className={inputCls} value={payload.npcAvatar??""} onChange={(e)=>set({npcAvatar:e.target.value})} placeholder="NPC avatar"/></Field>
        </div>
        <Field label="NPC Line"><input className={inputCls} value={payload.npcLine??""} onChange={(e)=>set({npcLine:e.target.value})} placeholder="NPC line"/></Field>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="NPC Line Hanzi"><input className={inputCls} value={payload.npcLineHanzi??""} onChange={(e)=>set({npcLineHanzi:e.target.value})} placeholder="NPC line hanzi"/></Field>
          <Field label="NPC Line Pinyin"><input className={inputCls} value={payload.npcLinePinyin??""} onChange={(e)=>set({npcLinePinyin:e.target.value})} placeholder="NPC line pinyin"/></Field>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between"><span className="text-xs font-semibold">Options</span><button type="button" className="text-xs text-[var(--primary)]" onClick={()=>set({options:[...options,{id:nextId("o", options),text:"",isCorrect:false,responseFeedback:""}]})}>+ Add</button></div>
          {options.map((o:any,i:number)=>(
            <div key={o.id||i} className="rounded-lg border border-[var(--line)] p-2 space-y-2">
              <div className="flex justify-between"><label className="text-xs flex items-center gap-2"><input type="checkbox" checked={!!o.isCorrect} onChange={(e)=>{const next=[...options]; next[i]={...o,isCorrect:e.target.checked}; set({options:next});}}/> Correct</label><button type="button" onClick={()=>set({options:options.filter((_:any,idx:number)=>idx!==i)})} className="rounded-lg p-1 text-red-600"><Trash2 size={14}/></button></div>
              <div className="grid gap-2 sm:grid-cols-3">
                <Field label="ID"><input className={`${inputCls} bg-[var(--bg)] text-[var(--muted)]`} value={o.id} readOnly placeholder="ID"/></Field>
                <Field label="Text"><input className={inputCls} value={o.text} onChange={(e)=>{const next=[...options]; next[i]={...o,text:e.target.value}; set({options:next});}} placeholder="Text"/></Field>
                <Field label="Hanzi"><input className={inputCls} value={o.hanzi??""} onChange={(e)=>{const next=[...options]; next[i]={...o,hanzi:e.target.value}; set({options:next});}} placeholder="Hanzi"/></Field>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <Field label="Pinyin"><input className={inputCls} value={o.pinyin??""} onChange={(e)=>{const next=[...options]; next[i]={...o,pinyin:e.target.value}; set({options:next});}} placeholder="Pinyin"/></Field>
                <Field label="Feedback"><input className={inputCls} value={o.responseFeedback??""} onChange={(e)=>{const next=[...options]; next[i]={...o,responseFeedback:e.target.value}; set({options:next});}} placeholder="Feedback"/></Field>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return <label className="block space-y-1 text-sm"><span className="font-semibold">Payload (JSON)</span><textarea className={`${inputCls} min-h-[140px] font-mono text-xs`} value={JSON.stringify(payload ?? {}, null, 2)} onChange={(e)=>{try{onChange(JSON.parse(e.target.value||"{}"));}catch{}}} /></label>;
}
