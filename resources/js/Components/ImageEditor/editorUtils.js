import { useEffect, useState } from 'react';
import { resolveStorageUrl } from '@/Utils/media';

export const CANVAS_PRESETS = [
    { label: '1:1', width: 1080, height: 1080 },
    { label: '4:5', width: 1080, height: 1350 },
    { label: 'แนวนอน', width: 1200, height: 630 },
];

export const FONT_FAMILIES = ['Sarabun', 'Kanit', 'Prompt', 'Niramit', 'Chakra Petch', 'Tahoma', 'Arial'];

export function createId() {
    return globalThis.crypto?.randomUUID?.() || `element-${Date.now()}-${Math.random()}`;
}

export function mediaUrl(media) {
    return resolveStorageUrl(media) || null;
}

export function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

export function coverCrop(image, width, height) {
    if (!image?.naturalWidth || !image?.naturalHeight) return null;

    const imageRatio = image.naturalWidth / image.naturalHeight;
    const targetRatio = width / height;

    if (imageRatio > targetRatio) {
        const cropWidth = image.naturalHeight * targetRatio;
        return {
            x: (image.naturalWidth - cropWidth) / 2,
            y: 0,
            width: cropWidth,
            height: image.naturalHeight,
        };
    }

    const cropHeight = image.naturalWidth / targetRatio;
    return {
        x: 0,
        y: (image.naturalHeight - cropHeight) / 2,
        width: image.naturalWidth,
        height: cropHeight,
    };
}

export function useCanvasImage(src) {
    const [image, setImage] = useState(null);

    useEffect(() => {
        if (!src) {
            setImage(null);
            return undefined;
        }

        const nextImage = new window.Image();
        if (/^https?:\/\//i.test(src)) {
            const sourceUrl = new URL(src, window.location.href);
            if (sourceUrl.origin !== window.location.origin) {
                nextImage.crossOrigin = 'anonymous';
            }
        }
        nextImage.onload = () => setImage(nextImage);
        nextImage.onerror = () => setImage(null);
        nextImage.src = src;

        return () => {
            nextImage.onload = null;
            nextImage.onerror = null;
        };
    }, [src]);

    return image;
}
