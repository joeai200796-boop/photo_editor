// 1. تعريف العناصر الأساسية
const saturate = document.getElementById("saturate");
const contrast = document.getElementById("contrast");
const brightness = document.getElementById("brightness");
const sepia = document.getElementById("sepia");
const grayscale = document.getElementById("grayscale");
const blur = document.getElementById("blur");
const hueRotate = document.getElementById("hue-rotate");

const upload = document.getElementById("upload");
const download = document.getElementById("download");
const exportFormat = document.getElementById("export-format");
const reset = document.getElementById("reset");
const img = document.getElementById("img");

const dropZone = document.getElementById("drop-zone");
const dropPlaceholder = document.getElementById("drop-placeholder");
const imgBox = document.querySelector(".img-box");
const filtersPanel = document.getElementById("filters-panel");
const transformTools = document.getElementById("transform-tools");
const compareBtn = document.getElementById("compare-btn");

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

// متغيرات حالة التدوير والقلب
let rotateDeg = 0;
let flipH = 1;
let flipV = 1;

// قوالب الفلاتر الجاهزة (Presets)
const presets = {
    normal:  { saturate: 100, contrast: 100, brightness: 100, sepia: 0,  grayscale: 0, blur: 0, hue: 0 },
    vintage: { saturate: 80,  contrast: 115, brightness: 105, sepia: 45, grayscale: 0, blur: 0, hue: 0 },
    bw:      { saturate: 0,   contrast: 135, brightness: 100, sepia: 0,  grayscale: 1, blur: 0, hue: 0 },
    warm:    { saturate: 125, contrast: 105, brightness: 105, sepia: 20, grayscale: 0, blur: 0, hue: 350 },
    cool:    { saturate: 110, contrast: 110, brightness: 100, sepia: 0,  grayscale: 0, blur: 0, hue: 190 }
};

// 2. دالة الرسم المركزية على الكانفاس (تشمل الفلاتر + التدوير + القلب)
function applyChanges(isComparing = false) {
    if (!img.src) return;

    // إذا تم تدوير الصورة 90 أو 270 درجة، نعكس العرض والارتفاع للكانفاس
    const isRotatedSideways = Math.abs(rotateDeg) % 180 === 90;
    canvas.width = isRotatedSideways ? img.naturalHeight : img.naturalWidth;
    canvas.height = isRotatedSideways ? img.naturalWidth : img.naturalHeight;

    ctx.save(); // حفظ الحالة الأصلية قبل التحويل

    // نقل نقطة الأصل لمنتصف الكانفاس لتطبيق التدوير والقلب من المركز
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotateDeg * Math.PI) / 180);
    ctx.scale(flipH, flipV);

    // تطبيق الفلاتر (أو إلغاؤها مؤقتاً أثناء الضغط على زرار Compare)
    if (isComparing) {
        ctx.filter = "none";
    } else {
        ctx.filter = `
            saturate(${saturate.value}%)
            contrast(${contrast.value}%)
            brightness(${brightness.value}%)
            sepia(${sepia.value}%)
            grayscale(${grayscale.value})
            blur(${blur.value}px)
            hue-rotate(${hueRotate.value}deg)
        `;
    }

    // رسم الصورة متمركزة حول نقطة الأصل الجديدة
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    ctx.restore(); // استعادة الحالة الأصلية
}

// 3. تحديث الأرقام المعروضة جنب كل سلايدر
function updateLabels() {
    document.querySelectorAll("ul li input[type='range']").forEach(input => {
        const valSpan = document.getElementById(`${input.id}-val`);
        if (valSpan) {
            valSpan.textContent = `${input.value}${input.dataset.unit}`;
        }
    });
}

// 4. إعادة ضبط كل القيم (Reset)
function resetValue() {
    saturate.value = "100";
    contrast.value = "100";
    brightness.value = "100";
    sepia.value = "0";
    grayscale.value = "0";
    blur.value = "0";
    hueRotate.value = "0";

    rotateDeg = 0;
    flipH = 1;
    flipV = 1;

    document.querySelectorAll(".preset-btn").forEach(btn => btn.classList.remove("active"));
    document.querySelector('[data-preset="normal"]').classList.add("active");

    updateLabels();
    applyChanges();
}

// 5. الحالة المبدئية عند فتح الصفحة
window.onload = function () {
    download.style.display = "none";
    reset.style.display = "none";
    exportFormat.style.display = "none";
};

// 6. دالة موحدة لمعالجة أي صورة (سواء من Upload أو Drag & Drop)
function loadImageFile(file) {
    if (!file || !file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = function () {
        img.src = reader.result;
    };

    img.onload = function () {
        // إظهار واجهة التعديل وإخفاء شاشة البداية
        dropPlaceholder.style.display = "none";
        dropZone.classList.add("has-image");
        imgBox.style.display = "flex";
        transformTools.style.display = "flex";
        filtersPanel.classList.remove("disabled");

        download.style.display = "inline-flex";
        reset.style.display = "inline-flex";
        exportFormat.style.display = "inline-block";

        img.style.display = "none";
        resetValue();
    };
}

// الرفع عبر الزرار
upload.onchange = function () {
    loadImageFile(upload.files[0]);
};

// السحب والإفلات (Drag & Drop)
dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.classList.add("drag-over");
});

dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("drag-over");
});

dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("drag-over");
    if (e.dataTransfer.files.length > 0) {
        loadImageFile(e.dataTransfer.files[0]);
    }
});

// 7. التفاعل مع السلايدرز + ميزة Double-Click لإعادة ضبط فلتر واحد
const filters = document.querySelectorAll("ul li input");
filters.forEach(filter => {
    filter.addEventListener("input", () => {
        updateLabels();
        applyChanges();
    });

    // الضغط المزدوج يرجّع السلايدر لقيمته الافتراضية
    filter.addEventListener("dblclick", () => {
        filter.value = filter.dataset.default;
        updateLabels();
        applyChanges();
    });
});

// 8. أزرار الفلاتر الجاهزة (Presets)
document.querySelectorAll(".preset-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".preset-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        const p = presets[btn.dataset.preset];
        saturate.value = p.saturate;
        contrast.value = p.contrast;
        brightness.value = p.brightness;
        sepia.value = p.sepia;
        grayscale.value = p.grayscale;
        blur.value = p.blur;
        hueRotate.value = p.hue;

        updateLabels();
        applyChanges();
    });
});

// 9. أزرار التدوير والقلب (Rotate & Flip)
document.getElementById("rotate-left").onclick = () => {
    rotateDeg = (rotateDeg - 90) % 360;
    applyChanges();
};

document.getElementById("rotate-right").onclick = () => {
    rotateDeg = (rotateDeg + 90) % 360;
    applyChanges();
};

document.getElementById("flip-h").onclick = () => {
    flipH *= -1;
    applyChanges();
};

document.getElementById("flip-v").onclick = () => {
    flipV *= -1;
    applyChanges();
};

// 10. مقارنة قبل / بعد (Press & Hold)
compareBtn.addEventListener("mousedown", () => applyChanges(true));
compareBtn.addEventListener("mouseup", () => applyChanges(false));
compareBtn.addEventListener("mouseleave", () => applyChanges(false));
// دعم اللمس على الموبايل
compareBtn.addEventListener("touchstart", (e) => {
    e.preventDefault();
    applyChanges(true);
});
compareBtn.addEventListener("touchend", () => applyChanges(false));

// 11. التحميل بالصيغة المختارة واسم الملف الأصلي
download.onclick = function () {
    const mimeType = exportFormat.value; // image/png | image/jpeg | image/webp
    const extension = mimeType.split("/")[1].replace("jpeg", "jpg");
    const originalName = upload.files[0] ? upload.files[0].name.replace(/\.[^/.]+$/, "") : "image";

    download.download = `${originalName}-edited(Joe_Advertise).${extension}`;
    download.href = canvas.toDataURL(mimeType, 0.92);
};