const sky = [
 ['eso1339g','NASA/JPL-Caltech/ESO/R. Hurt'],
 ['eso0932a','ESO/S. Brunier'],
 ['eso1242a','ESO/VVV Survey/D. Minniti'],
 ['eso0949b','ESO/VISTA. Acknowledgment: Cambridge Astronomical Survey Unit']
];
const choice = new URLSearchParams(location.search).get('sky');
if (/^[1-4]$/.test(choice)) {
 const [id, credit] = sky[Number(choice)-1];
 document.documentElement.dataset.sky=choice;
 const source=document.querySelector('#credit');
 source.href='https://www.eso.org/public/images/'+id+'/';
 source.textContent=credit;
 for(const link of document.querySelectorAll('a[href$=".html"]')) link.search='?sky='+choice;
}
