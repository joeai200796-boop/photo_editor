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
// تحميل اللوجو لاستخدامه كعلامة مائية عند التحميل
const brandLogo = new Image();
brandLogo.src = "joe ads logo .egy.png"; // تأكد إن الاسم مطابق لاسم ملف اللوجو عندك
const dimensionsBadge = document.getElementById("dimensions-badge");
let currentRatio = "free"; // النسبة الحالية للقص
let currentFileName = "image"; // حفظ اسم الملف سواء جه من Upload أو Paste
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

    // 1. حساب أبعاد الصورة بعد التدوير
    const isRotatedSideways = Math.abs(rotateDeg) % 180 === 90;
    const baseW = isRotatedSideways ? img.naturalHeight : img.naturalWidth;
    const baseH = isRotatedSideways ? img.naturalWidth : img.naturalHeight;

    // 2. حساب أبعاد القص من المنتصف (Center Crop) حسب النسبة المختارة
    let targetW = baseW;
    let targetH = baseH;

    if (currentRatio !== "free") {
        const [rw, rh] = currentRatio.split(":").map(Number);
        const desiredRatio = rw / rh;
        const currentImgRatio = baseW / baseH;

        if (currentImgRatio > desiredRatio) {
            // الصورة أعرض من المطلوب -> نقص من العرض
            targetW = Math.round(baseH * desiredRatio);
        } else {
            // الصورة أطول من المطلوب -> نقص من الارتفاع
            targetH = Math.round(baseW / desiredRatio);
        }
    }

    canvas.width = targetW;
    canvas.height = targetH;

    // تحديث شارة الأبعاد بالبكسل الحقيقي
    dimensionsBadge.textContent = `${targetW} × ${targetH} px`;

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotateDeg * Math.PI) / 180);
    ctx.scale(flipH, flipV);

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

    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    ctx.restore();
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
    currentRatio = "free";
document.querySelectorAll(".crop-btn").forEach(btn => btn.classList.remove("active"));
document.querySelector('[data-ratio="free"]').classList.add("active");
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
    currentFileName = file.name ? file.name.replace(/\.[^/.]+$/, "") : "pasted-image";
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
    const mimeType = exportFormat.value;
    const extension = mimeType.split("/")[1].replace("jpeg", "jpg");

    // 1. إنشاء كانفاس مؤقت بنفس أبعاد الصورة النهائية
    const exportCanvas = document.createElement("canvas");
    const exportCtx = exportCanvas.getContext("2d");
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;

    // 2. إذا اختار المستخدم صيغة JPG، نضع خلفية بيضاء لمنع تحول الشفافية للأسود
    if (mimeType === "image/jpeg") {
        exportCtx.fillStyle = "#ffffff";
        exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    }

    // 3. نسخ الصورة المعدلة بكل فلاترها للكانفاس المؤقت
    exportCtx.drawImage(canvas, 0, 0);

    // 4. حساب مقاس ومكان الشعار كعلامة مائية أسفل الصورة
    const minSide = Math.min(exportCanvas.width, exportCanvas.height);
    const logoSize = Math.min(Math.max(40, Math.round(minSide * 0.14)), minSide);
    const padding = Math.min(Math.max(12, Math.round(minSide * 0.025)), (minSide - logoSize) / 2);

    // 5. إضافة الشعار وحده أسفل يمين الصورة
    if (brandLogo.complete && brandLogo.naturalWidth > 0) {
        const logoX = exportCanvas.width - logoSize - padding;
        const logoY = exportCanvas.height - logoSize - padding;

        exportCtx.save();
        exportCtx.globalAlpha = 0.85;
        exportCtx.imageSmoothingEnabled = true;
        exportCtx.imageSmoothingQuality = "high";
        exportCtx.beginPath();
        exportCtx.arc(logoX + logoSize / 2, logoY + logoSize / 2, logoSize / 2, 0, Math.PI * 2);
        exportCtx.clip();
        exportCtx.drawImage(brandLogo, logoX, logoY, logoSize, logoSize);
        exportCtx.restore();
    }

    // 6. تصدير الصورة النهائية بالعلامة المائية واسم البراند
    download.download = `${currentFileName}-Joe_Advertise.${extension}`;
    download.href = exportCanvas.toDataURL(mimeType, 0.92);
};
// 12. تفعيل أزرار القص السريع (Full, 1:1, 9:16, 16:9)
document.querySelectorAll(".crop-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".crop-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentRatio = btn.dataset.ratio;
        applyChanges();
    });
});

// 13. ميزة لصق الصور مباشرة من الحافظة (Ctrl + V)
window.addEventListener("paste", (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let item of items) {
        if (item.type.startsWith("image/")) {
            const file = item.getAsFile();
            loadImageFile(file);
            break;
        }
    }
});

// 14. تثبيت التطبيق وتشغيله دون إنترنت
const installDialog = document.getElementById("install-dialog");
const installConfirm = document.getElementById("install-confirm");
const installDismiss = document.getElementById("install-dismiss");
const installHelp = document.getElementById("install-help");
const installPromptKey = "photo-editor-install-prompt-dismissed";
let installPromptEvent = null;
let installHelpVisible = false;

function isAppInstalled() {
    return window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
}

function showInstallDialog() {
    const isMobile = window.matchMedia("(max-width: 900px)").matches ||
        /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (isMobile && !isAppInstalled() && localStorage.getItem(installPromptKey) !== "true") {
        installDialog.hidden = false;
        installConfirm.focus();
    }
}

window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPromptEvent = event;
    installConfirm.textContent = "تثبيت التطبيق";
});

window.addEventListener("appinstalled", () => {
    localStorage.setItem(installPromptKey, "true");
    installDialog.hidden = true;
});

installConfirm.addEventListener("click", async () => {
    if (installPromptEvent) {
        installPromptEvent.prompt();
        await installPromptEvent.userChoice;
        installPromptEvent = null;
        installDialog.hidden = true;
        return;
    }

    if (!installHelpVisible) {
        installHelp.textContent = /iPhone|iPad|iPod/i.test(navigator.userAgent)
            ? "من قائمة المشاركة في المتصفح، اختر «إضافة إلى الشاشة الرئيسية»."
            : "افتح قائمة المتصفح (⋮)، ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».";
        installHelp.hidden = false;
        installHelpVisible = true;
        installConfirm.textContent = "حسنًا";
        return;
    }

    installDialog.hidden = true;
});

installDismiss.addEventListener("click", () => {
    localStorage.setItem(installPromptKey, "true");
    installDialog.hidden = true;
});

window.addEventListener("load", () => {
    window.setTimeout(showInstallDialog, 800);
});

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js").catch((error) => {
            console.error("Service worker registration failed:", error);
        });
    });
}