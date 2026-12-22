import {grid,total} from '../site/tablolar.js';
const add=r=>'B'+r+'+C'+r, sub=r=>'B'+r+'-C'+r, mul=r=>'B'+r+'*C'+r;
const bill=(name,rows)=>total(grid(name,[['Kod','Tutar','Ödenen','Kalan'],...rows],{D:sub}),'D');
const items=(name,rows)=>total(grid(name,[['Kalem','Adet','Birim','Toplam'],...rows],{D:mul}),'D');
export function sheet(day,l) {
  const {r,price}=l;
  switch(day){
    case 1:return items('Giriş',[['R11',3,r],['R12',4,r+500]]);
    case 3:return grid('İptal',[['Kod','Ön ödeme','Kesinti','İade'],['R14',800,200]],{D:sub});
    case 4:return bill('Folio',[['R11 oda',3*r,500],['Mini bar',240,0]]);
    case 5:return bill('Çıkış',[['R11',3*r+240,3*r+240],['R12',4*(r+500),1000],['R13',3*r,600]]);
    case 6:return items('Grup',[['101',3,r-100],['102',3,r-100],['103',3,r-100]]);
    case 8:return items('Servis',[['Kahve',6,50],['Çamaşır',2,150]]);
    case 9:return bill('Grup kapanış',[['G21 oda',9*(r-100),3000],['Ek hizmet',600,0]]);
    case 12:return bill('Süit',[['R31 oda',4*price,1500],['Transfer',400,0]]);
    case 13:return items('Kontenjan',[['201',2,r+500],['202',2,r+500]]);
    case 14:return items('Etkinlik',[['Kahve',12,75],['Öğle',6,150]]);
    case 15:return bill('Organizasyon',[['G41 oda',4*(r+500),2000],['Etkinlik',1800,0]]);
    case 16:return grid('Kanal',[['Kod','Brüt','Komisyon %','Kesinti','Net'],['R51',2*r,10]],{D:i=>mul(i)+'/100',E:i=>'B'+i+'-D'+i});
    case 18:return bill('Ön ödeme',[['R51',3*r,2*r],['R52',2*r,2*r]]);
    case 19:return total(grid('Geceleme',[['Grup','İlk','Ek','Gece'],['İlk hafta',7,3],['Grup',3,6],['Süit',4,4],['Son hafta',3,2]],{D:add}),'D');
  }
}
