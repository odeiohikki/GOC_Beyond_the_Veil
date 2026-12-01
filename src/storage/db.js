import {act,defaults,latest,readSlot,resolveCopies,validSettings,validSlot} from '../core/domain.js';

function request(req) {
  return new Promise((resolve,reject)=>{
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
}
export async function openStorage() {
  const opening=indexedDB.open('goc-lab01',1);
  opening.onupgradeneeded=()=>{
    opening.result.createObjectStore('campaigns',{keyPath:'id'});
    opening.result.createObjectStore('preferences');
  };
  const db=await request(opening);
  db.onversionchange=()=>db.close();
  async function run(stores,mode,operation) {
    const tx=db.transaction(stores,mode);
    const done=new Promise((resolve,reject)=>{
      tx.oncomplete=resolve;
      tx.onabort=()=>reject(tx.error ?? Error('Escrita cancelada.'));
    });
    try {
      const [result]=await Promise.all([operation(tx),done]);
      return result;
    } catch(error) {
      try { tx.abort(); } catch { /* A transação já terminou. */ }
      await done.catch(()=>{});
      throw error;
    }
  }
  const validRevisions=row=>[row?.current,row?.previous].filter(slot=>validSlot(slot) && slot.id===row.id);
  const recover=row=>validRevisions(row).sort((a,b)=>b.revision-a.revision)[0];
  const snapshot=()=>run(['campaigns','preferences'],'readonly',async tx=>{
    const [rows,prefs]=await Promise.all([request(tx.objectStore('campaigns').getAll()),request(tx.objectStore('preferences').get('global'))]);
    const slots=rows.map(recover).filter(Boolean);
    return {slots,settings:validSettings(prefs)?prefs:defaults,unreadable:rows.length-slots.length,
      recovered:rows.filter(row=>recover(row) && recover(row)!==row.current).length,last:latest(slots)};
  });
  return {
    snapshot,
    add:slot=>run(['campaigns'],'readwrite',async tx=>{
      readSlot(slot);
      await request(tx.objectStore('campaigns').add({id:slot.id,current:slot}));
      return slot;
    }),
    update:(id,action,expectedRevision)=>run(['campaigns'],'readwrite',async tx=>{
      const store=tx.objectStore('campaigns');
      const previous=recover(await request(store.get(id)));
      if (!previous) throw Error('Campanha indisponível.');
      if (action.type==='manual' && expectedRevision!==previous.revision) throw Error('O slot mudou em outra aba. Reabra a campanha.');
      const state=act(previous.state,action);
      if (state===previous.state && action.type!=='manual') return previous;
      const current={...previous,state:structuredClone(state),revision:previous.revision+1,updated:Math.max(Date.now(),previous.updated+1)};
      readSlot(current);
      await request(store.put({id,current,previous}));
      return current;
    }),
    remove:id=>run(['campaigns'],'readwrite',tx=>request(tx.objectStore('campaigns').delete(id))),
    setting:(key,value)=>run(['preferences'],'readwrite',async tx=>{
      if (!Object.hasOwn(defaults,key) || typeof value!=='boolean') throw Error('Configuração inválida.');
      const store=tx.objectStore('preferences');
      const current=await request(store.get('global'));
      return request(store.put({...(validSettings(current)?current:defaults),[key]:value},'global'));
    }),
    import:data=>run(['campaigns','preferences'],'readwrite',async tx=>{
      const store=tx.objectStore('campaigns');
      const copies=resolveCopies(data.slots,await request(store.getAllKeys()));
      await Promise.all([
        ...copies.map(slot=>request(store.add({id:slot.id,current:readSlot(slot)}))),
        request(tx.objectStore('preferences').put(data.settings,'global'))
      ]);
    })
  };
}
