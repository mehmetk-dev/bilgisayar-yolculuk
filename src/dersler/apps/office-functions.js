// İşlevler, hesap tablosunun sayı ve ölçüt dönüşümlerini kullanır.
export function officeFunctions({isRange, criterion, txt, low, FErr}) {
  function requireValue(ok, code='#DEĞER!') { if (!ok) throw new FErr(code); }
  function vector(r) {
    requireValue(isRange(r) && (r.cols===1 || r.rows===1));
    return r.vals;
  }
  function match(v,r) { return vector(r).findIndex(x=>low(x)===low(v)); }
  function multi(args, sum) {
    const pairs = args.slice(sum ? 1 : 0), base=args[0];
    requireValue(isRange(base) && pairs.length>=2 && pairs.length%2===0);
    const tests=[];
    for(let i=0;i<pairs.length;i+=2) {
      const r=pairs[i], test=criterion(pairs[i+1]);
      requireValue(isRange(r) && r.rows===base.rows && r.cols===base.cols);
      tests.push(j=>test(r.vals[j]));
    }
    return base.vals.reduce((n,v,j)=>n+(tests.every(test=>test(j)) ? (sum ? (typeof v==='number'?v:0) : 1) : 0),0);
  }
  function cut(side) {
    return (a,num)=>{
      requireValue(a.length>=1 && a.length<=2);
      const n=a.length===1?1:Math.trunc(num(a[1]));
      requireValue(n>=0);
      return side==='left'?txt(a[0]).slice(0,n):n?txt(a[0]).slice(-n):'';
    };
  }
  return {
    VE:(a,num)=>{requireValue(a.length);return a.every(x=>!!num(x));},
    YADA:(a,num)=>{requireValue(a.length);return a.some(x=>!!num(x));},
    KIRP:a=>{requireValue(a.length===1);return txt(a[0]).trim().replace(/ +/g,' ');},
    UZUNLUK:a=>{requireValue(a.length===1);return txt(a[0]).length;},
    SOLDAN:cut('left'), SAĞDAN:cut('right'),
    PARÇAAL:(a,num)=>{
      requireValue(a.length===3);
      const start=Math.trunc(num(a[1]))-1, count=Math.trunc(num(a[2]));
      requireValue(start>=0 && count>=0);
      return txt(a[0]).slice(start,start+count);
    },
    ÇOKEĞERSAY:a=>multi(a,false), ÇOKETOPLA:a=>multi(a,true),
    ÇAPRAZARA:a=>{
      requireValue(a.length===3 || a.length===4);
      const j=match(a[0],a[1]), out=vector(a[2]);
      requireValue(out.length===a[1].vals.length);
      if(j<0 && a.length===4) return a[3];
      requireValue(j>=0,'#YOK');
      return out[j];
    },
    KAÇINCI:a=>{
      requireValue(a.length===3 && a[2]===0);
      const j=match(a[0],a[1]);
      requireValue(j>=0,'#YOK');
      return j+1;
    },
    İNDİS:(a,num)=>{
      const [r,row,col=1]=a;
      requireValue(isRange(r) && a.length>=2 && a.length<=3);
      const i=Math.trunc(num(row)), j=Math.trunc(num(col));
      requireValue(i>0 && i<=r.rows && j>0 && j<=r.cols,'#BAŞV!');
      return r.vals[(i-1)*r.cols+j-1];
    }
  };
}
