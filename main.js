let saturate=document.getElementById("saturate");
let constrast=document.getElementById("contrast");
let brightness=document.getElementById("brightness");
let sepia=document.getElementById("sepia");
let grayscale=document.getElementById("grayscale");
let blur=document.getElementById("blur");
let hueRotate=document.getElementById("hue-rotate");

let upload=document.getElementById("upload");
let download=document.getElementById("download");
let img=document.getElementById("img");


let reset = document.getElementById('reset');
let imgBox = document.querySelector('.img-box');

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext('2d');

function resetValue(){
    img.style.filter='none';
    saturate.value='100';
    constrast.value='100';
    brightness.value='100';
    sepia.value='0';
    grayscale.value='0';
    blur.value='0';
    hueRotate.value='0';
    ctx.filter = 'none';
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
}

onload = function (){
    download.style.display= 'none';
    reset.style.display= 'none';
    imgBox.style.display='flex';
}
upload.onchange = function(){
    resetValue();
    
    download.style.display = 'inline-flex';
    reset.style.display = 'inline-flex';   
    imgBox.style.display='block';
    let file = new FileReader();
    file.readAsDataURL(upload.files[0]);
    file.onload = function(){
        img.src=file.result;
    }
img.onload= function(){
    canvas.width= img.naturalWidth;
    canvas.height = img.naturalHeight;
    ctx.drawImage(img,0,0,canvas.width,canvas.height);
    img.style.display='none';
}
}
let filters = document.querySelectorAll("ul li input");
filters.forEach(  filter =>  {
 filter.addEventListener('input',function(){
    ctx.filter= `  
    saturate(${saturate.value}%)
    contrast(${constrast.value}%)
    brightness(${brightness.value}%)
    sepia(${sepia.value}%)
    grayscale(${grayscale.value})
    blur(${blur.value}px)
    hue-rotate(${hueRotate.value}deg)
    `
        ctx.drawImage(img,0,0,canvas.width,canvas.height);

 })

})
download.onclick = function (){
    let originalName = upload.files[0] ? upload.files[0].name.replace(/\.[^/.]+$/, "") : "image";
    download.download = `${originalName}-edited(©Joe Advertise editor).png`;
    download.href=canvas.toDataURL("image/png");
}