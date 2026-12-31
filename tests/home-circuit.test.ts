import { describe, expect, it } from 'vitest';
import { claimCircuit } from '../src/lib/home-circuit';
describe('home circuit lifetime', () => {
  it('claims once across page visits and themes', () => {
    const values = new Map<string,string>();
    const storage = {getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>{values.set(key,value);}};
    expect(claimCircuit(storage)).toBe(true);
    expect(claimCircuit(storage)).toBe(false);
    expect(claimCircuit(storage)).toBe(false);
  });
  it.each(['read','write','ignored'])('stays still if storage fails: %s', failure => {
    expect(claimCircuit({getItem:()=>{if(failure==='read')throw Error();return null;},setItem:()=>{if(failure==='write')throw Error();}})).toBe(false);
  });
});
