/* AI-generated photos (Figma image generation). People are made up. */
Object.assign(PHOTO,{A:'img/av-A.jpg',D:'img/av-D.jpg?v=4',P:'img/av-P.jpg?v=2',N:'img/av-N.jpg',C:'img/av-C.jpg',group:'img/grp-ball4.jpg'});
Object.assign(VPHOTO,{football:['img/v-football1.jpg','img/v-football2.jpg'],cricket:['img/v-cricket1.jpg'],badminton:['img/v-badminton1.jpg'],cafe:['img/v-cafe1.jpg','img/v-cafe2.jpg'],food:['img/v-food1.jpg'],movie:['img/v-movie1.jpg']});

/* real venue photos (from each venue's Playo page), cropped square */
Object.assign(VREAL,{v0:1,v1:1,v2:1,v3:1,v4:1,v5:1,v6:1,v7:1,v8:1,v9:1,v10:1,v11:1,v12:1,v13:1,v14:1,v15:1,v16:1,v17:1,v18:1,v19:1,v20:1,v21:1,v22:1,v23:1,v24:1,v25:1,v26:1,v27:1});

/* warm every avatar and group photo once, and keep the decoded images alive, so no profile picture flashes grey while it loads */
window.__keepImg=[];[...Object.values(PHOTO),'img/wallpaper.jpg?v=2'].forEach(u=>{const i=new Image();i.src=u;(i.decode?i.decode():Promise.resolve()).catch(()=>{});window.__keepImg.push(i)});
/* warm every photo once the page is idle so faces and venue pictures never pop in late (user, 16 Dec) */
window.PHOTO_CACHE=[];addEventListener('load',()=>setTimeout(()=>{const u=[...Object.values(PHOTO),...Object.values(VPHOTO).flat(),...Object.keys(VREAL).map(id=>'img/venues/'+id+'.jpg')];u.forEach(s=>{const i=new Image();i.decoding='async';i.src=s;i.decode&&i.decode().catch(()=>{});PHOTO_CACHE.push(i)})},400));
