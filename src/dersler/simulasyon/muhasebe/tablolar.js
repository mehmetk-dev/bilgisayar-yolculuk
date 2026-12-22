import { grid,total } from '../site/tablolar.js';

const minus=r=>'B'+r+'-C'+r,plus=r=>'B'+r+'+C'+r,mul=r=>'B'+r+'*C'+r;
function invoice(name,rows) {
  return total(grid(name,[['Ürün','Adet','Birim','Net','KDV %','KDV','Tutar'],...rows.map(r=>[...r,null,20])],
    {D:mul,F:r=>'D'+r+'*E'+r+'/100',G:r=>'D'+r+'+F'+r}),'G');
}
export function sheet(day,l) {
  const {bank0,firm,vat,cost,bank,accounts}=l;
  switch(day) {
    case 1:return grid('Devir',[['Hesap','Banka','Kasa','Toplam'],['Açılış',bank0,2000]],{D:plus});
    case 2:return invoice('Alış',[['Dosya',40,100],['Klasör',20,150]]);
    case 3:return total(grid('Satış',[['Ürün','Adet','Fiyat','Brüt','İskonto %','Matrah','Dahil'],['Dosya',10,200,null,10],['Klasör',5,400,null,10]],
      {D:mul,F:r=>'D'+r+'*(100-E'+r+')/100',G:r=>'F'+r+'*120/100'}),'G');
    case 4:case 6:case 15: {
      const incoming=day===4?[3000,3600,1200,0]:day===15?[5688,0,1200,0]:null;
      return total(grid(day===4?'Havale':day===6?'Açıklar':'Tahsilat',[['Cari',incoming?'Önceki':'Toplam',incoming?'Gelen':'Kapanan','Kalan'],
        ...accounts.slice(0,4).map(([name,,gross,closed,left],i)=>[name,incoming?left:gross,incoming?incoming[i]:closed])],{D:minus}),'D');
    }
    case 7:return grid('POS',[['Parti','Brüt','Oran %','Kesinti','Net'],['POS-7',6000,2]],{D:r=>mul(r)+'/100',E:r=>'B'+r+'-D'+r});
    case 8:return total(grid('Masraf',[['Fiş','Adet','Birim','Gider'],['Kargo',3,120],['Ulaşım',4,60]],{D:mul}),'D');
    case 9:return totalOffers();
    case 11:return invoice('Fatura',[['Davet',200,18],['Afiş',30,60]]);
    case 12:return total(grid('Ödeme',[['Belge','Borç','Ödenen','Kalan'],['Devir',6000,6000],['A-21',8400,4200]],{D:minus}),'D');
    case 13:return invoice('İade',[['Dosya',5,100]]);
    case 14:return grid('Baskı',[['Firma','Net','KDV','Ödeme','Banka','Kalan'],[firm.name,firm.net,vat,null,bank]],{D:plus,F:r=>'E'+r+'-D'+r});
    case 16:return grid('Virman',[['Hesap','Önce','Hareket','Sonra'],['Kasa',l.till,-1000],['Banka',bank,1000]],{D:plus});
    case 17:return grid('Vergi',[['Tür','İlk','İade','Diğer','Net'],['Satış',720,72,2080],['Alış',1400,100,vat]],{E:r=>minus(r)+'+D'+r});
    case 18:return grid('Banka',[['Hesap','Defter','Ücret','Net','Ekstre','Fark'],['Banka',bank,80,null,bank-80]],{D:minus,F:r=>'D'+r+'-E'+r});
    case 19:return total(grid('Dağılım',[['Kalem','İlk','Ek','Toplam'],['Tuna',6000,4200],['Baskı',cost,0],['Kasa',360,240],['Banka',120,80]],{D:plus}),'D');
  }
}
function totalOffers() {
  return grid('Teklif',[['Firma','Baskı','Nakliye','Net','KDV %','Dahil'],['Pera',2800,200,null,20],['Atlas',3200,100,null,20],['Ekin',2500,200,null,20]],
    {D:plus,F:r=>'D'+r+'*(100+E'+r+')/100'});
}
