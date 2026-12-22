import {grid,total} from '../site/tablolar.js';
import {products} from './defter.js';
export const plus=i=>'B'+i+'+C'+i, minus=i=>'B'+i+'-C'+i, times=i=>'B'+i+'*C'+i;
export const rows=(name,headers,data,expr=times)=>total(grid(name,[headers,...data],{D:expr}),'D');
export const stockSheet=(name,l,delta,op)=>rows(name,['Ürün','Raf',op===plus?'Giren':'Çıkan','Kalan'],products.map((p,i)=>[p,l.stock[i],delta[i]]),op);
export const single=(name,labels,data,expr)=>grid(name,[labels,data],{D:expr});
export function task(day,titles,revision,revised) {
  return (brief,source,fields,work,change,to,terms,tip,options={})=>{
    const {pdf,attach=pdf?['pdf']:['xlsx'],bcc=[],...extra}=options;
    return {extended:true,title:titles[day-1],brief,source,fields:fields.map(([label,value,choices])=>({label,value,choices})),
      work,change:(revised&&revision?revision.message+' ':'')+change,tip,doc:pdf&&{terms:pdf},pending:!revised&&revision,
      out:{to,terms,attachments:attach,bcc},...extra};
  };
}
