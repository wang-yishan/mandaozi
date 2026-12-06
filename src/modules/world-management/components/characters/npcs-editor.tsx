"use client";

import { useState, useTransition } from "react";
import { useDragReorder } from "@/modules/world-management/hooks/use-drag-reorder";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { CmsNpc } from "@/modules/world-management/types/cms";
import { saveNpcsAdminAction } from "@/modules/world-management/server/actions";

const inputCls = "w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm";
function move<T>(arr: T[], i: number, d: -1 | 1) { const n=[...arr]; const j=i+d; if(j<0||j>=n.length) return n; [n[i],n[j]]=[n[j],n[i]]; return n; }

function newNpc(worldId: string, n: number): CmsNpc {
  const id = `npc-${crypto.randomUUID()}`;
  return {
    id, worldId, name: `NPC ${n + 1}`, role: "", avatar: "🙂", personality: "",
    dialogue: { id: `dlg-${crypto.randomUUID()}`, npcId: id, lines: [], responses: [] },
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  } as CmsNpc;
}

export function NpcsEditor({ worldId, initialNpcs }: { worldId: string; initialNpcs: CmsNpc[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [items, setItems] = useState<CmsNpc[]>(initialNpcs);
  const [msg, setMsg] = useState<string | null>(null);
  const drag = useDragReorder(items, setItems);
  const update = (id: string, patch: Partial<CmsNpc>) => setItems((p) => p.map((x) => x.id === id ? { ...x, ...patch } : x));
  const save = () => { setMsg(null); startTransition(async () => { try { await saveNpcsAdminAction(worldId, items); setMsg("Characters saved."); router.refresh(); } catch (e) { setMsg(e instanceof Error ? e.message : "Save failed"); } }); };

  return (
    <div className="space-y-4 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between gap-3"><p className="text-sm text-[var(--muted)]">{items.length} character(s)</p><button type="button" onClick={() => setItems((p) => [...p, newNpc(worldId, p.length)])} className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2 text-sm font-semibold"><Plus size={16} /> Add NPC</button></div>
      <div className="space-y-3">{items.map((npc, idx) => (
        <div key={npc.id} {...drag.getDragProps(idx)} className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2"><p className="text-sm font-bold">NPC {idx + 1}</p><div className="flex gap-1"><button type="button" onClick={() => setItems((p)=>move(p,idx,-1))} className="rounded-lg p-2 hover:bg-[var(--surface)]"><ArrowUp size={15}/></button><button type="button" onClick={() => setItems((p)=>move(p,idx,1))} className="rounded-lg p-2 hover:bg-[var(--surface)]"><ArrowDown size={15}/></button><button type="button" onClick={() => setItems((p) => p.filter((x) => x.id !== npc.id))} className="rounded-lg p-2 text-red-600 hover:bg-red-500/10"><Trash2 size={16} /></button></div></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input className={inputCls} value={npc.name} onChange={(e) => update(npc.id, { name: e.target.value })} placeholder="Name" />
            <input className={inputCls} value={npc.role} onChange={(e) => update(npc.id, { role: e.target.value })} placeholder="Role" />
            <input className={inputCls} value={npc.avatar} onChange={(e) => update(npc.id, { avatar: e.target.value })} placeholder="Avatar" />
            <input className={inputCls} value={npc.personality} onChange={(e) => update(npc.id, { personality: e.target.value })} placeholder="Personality" />
          </div>

          <div className="rounded-xl border border-[var(--line)] p-3 space-y-2">
            <div className="flex items-center justify-between"><p className="text-sm font-semibold">Dialogue Lines</p><button type="button" className="text-xs font-semibold text-[var(--primary)]" onClick={() => update(npc.id, { dialogue: { ...npc.dialogue, lines: [...(npc.dialogue.lines ?? []), { id: `line-${crypto.randomUUID()}`, speaker: "npc", text: "" }] } })}>+ Add line</button></div>
            {(npc.dialogue.lines ?? []).map((line: any, li: number) => (
              <div key={line.id} className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2"><select className={inputCls} value={line.speaker} onChange={(e) => { const lines=[...npc.dialogue.lines]; lines[li]={...line,speaker:e.target.value}; update(npc.id,{dialogue:{...npc.dialogue,lines}}); }}><option value="npc">npc</option><option value="narrator">narrator</option></select><button type="button" onClick={() => update(npc.id,{dialogue:{...npc.dialogue,lines:npc.dialogue.lines.filter((_:any,i:number)=>i!==li)}})} className="rounded-lg p-2 text-red-600 hover:bg-red-500/10"><Trash2 size={14}/></button></div>
                <input className={inputCls} value={line.text ?? ""} onChange={(e)=>{const lines=[...npc.dialogue.lines]; lines[li]={...line,text:e.target.value}; update(npc.id,{dialogue:{...npc.dialogue,lines}});}} placeholder="Text" />
                <div className="grid gap-2 sm:grid-cols-3"><input className={inputCls} value={line.hanzi ?? ""} onChange={(e)=>{const lines=[...npc.dialogue.lines]; lines[li]={...line,hanzi:e.target.value}; update(npc.id,{dialogue:{...npc.dialogue,lines}});}} placeholder="Hanzi" /><input className={inputCls} value={line.pinyin ?? ""} onChange={(e)=>{const lines=[...npc.dialogue.lines]; lines[li]={...line,pinyin:e.target.value}; update(npc.id,{dialogue:{...npc.dialogue,lines}});}} placeholder="Pinyin" /><input className={inputCls} value={line.translation ?? ""} onChange={(e)=>{const lines=[...npc.dialogue.lines]; lines[li]={...line,translation:e.target.value}; update(npc.id,{dialogue:{...npc.dialogue,lines}});}} placeholder="Translation" /></div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[var(--line)] p-3 space-y-2">
            <div className="flex items-center justify-between"><p className="text-sm font-semibold">Dialogue Responses</p><button type="button" className="text-xs font-semibold text-[var(--primary)]" onClick={() => update(npc.id, { dialogue: { ...npc.dialogue, responses: [...(npc.dialogue.responses ?? []), { id: `resp-${crypto.randomUUID()}`, text: "", feedback: "" }] } })}>+ Add response</button></div>
            {(npc.dialogue.responses ?? []).map((resp: any, ri: number) => (
              <div key={resp.id} className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2"><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={!!resp.isRecommended} onChange={(e)=>{const responses=[...npc.dialogue.responses]; responses[ri]={...resp,isRecommended:e.target.checked}; update(npc.id,{dialogue:{...npc.dialogue,responses}});}} /> Recommended</label><button type="button" onClick={() => update(npc.id,{dialogue:{...npc.dialogue,responses:npc.dialogue.responses.filter((_:any,i:number)=>i!==ri)}})} className="rounded-lg p-2 text-red-600 hover:bg-red-500/10"><Trash2 size={14}/></button></div>
                <input className={inputCls} value={resp.text ?? ""} onChange={(e)=>{const responses=[...npc.dialogue.responses]; responses[ri]={...resp,text:e.target.value}; update(npc.id,{dialogue:{...npc.dialogue,responses}});}} placeholder="Response text" />
                <div className="grid gap-2 sm:grid-cols-2"><input className={inputCls} value={resp.hanzi ?? ""} onChange={(e)=>{const responses=[...npc.dialogue.responses]; responses[ri]={...resp,hanzi:e.target.value}; update(npc.id,{dialogue:{...npc.dialogue,responses}});}} placeholder="Hanzi" /><input className={inputCls} value={resp.pinyin ?? ""} onChange={(e)=>{const responses=[...npc.dialogue.responses]; responses[ri]={...resp,pinyin:e.target.value}; update(npc.id,{dialogue:{...npc.dialogue,responses}});}} placeholder="Pinyin" /></div>
                <input className={inputCls} value={resp.feedback ?? ""} onChange={(e)=>{const responses=[...npc.dialogue.responses]; responses[ri]={...resp,feedback:e.target.value}; update(npc.id,{dialogue:{...npc.dialogue,responses}});}} placeholder="Feedback" />
              </div>
            ))}
          </div>
        </div>))}
      </div>
      {msg && <p className="text-sm text-[var(--muted)]">{msg}</p>}
      <button type="button" onClick={save} disabled={pending} className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{pending ? "Saving..." : "Save Characters"}</button>
    </div>
  );
}
