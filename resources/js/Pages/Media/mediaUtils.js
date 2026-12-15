export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

export const FOLDER_COLORS = [
    { label: 'เหลือง (มาตรฐาน)', hex: '#EAB308' },
    { label: 'น้ำเงิน', hex: '#2563EB' },
    { label: 'เขียว', hex: '#16A34A' },
    { label: 'แดง', hex: '#DC2626' },
    { label: 'ม่วง', hex: '#9333EA' },
    { label: 'ฟ้า', hex: '#0284C7' },
    { label: 'เทาเข้ม', hex: '#475569' },
];

export function formatBytes(bytes) {
    if (!bytes || bytes === 0) return '0 KB';
    const units = ['B', 'KB', 'MB', 'GB'];
    const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    const val = bytes / (1024 ** index);
    return `${val < 10 && index > 0 ? val.toFixed(1) : Math.round(val)} ${units[index]}`;
}

export function formatDate(value) {
    if (!value) return '-';
    const date = new Date(value);
    if (isNaN(date.getTime())) return '-';

    const day = date.getDate();
    const month = date.getMonth() + 1;
    const year = date.getFullYear() + 543;
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${day}/${month}/${year} ${hours}:${minutes}`;
}

export function getFileTypeLabel(mimeType, fileName = '') {
    if (mimeType === 'application/pdf' || fileName.toLowerCase().endsWith('.pdf')) {
        return 'เอกสาร PDF';
    }
    if (mimeType === 'image/png' || fileName.toLowerCase().endsWith('.png')) {
        return 'รูปภาพ PNG';
    }
    if (mimeType === 'image/jpeg' || fileName.toLowerCase().endsWith('.jpg') || fileName.toLowerCase().endsWith('.jpeg')) {
        return 'รูปภาพ JPEG';
    }
    if (mimeType === 'image/webp' || fileName.toLowerCase().endsWith('.webp')) {
        return 'รูปภาพ WEBP';
    }
    if (mimeType?.startsWith('image/')) {
        return 'รูปภาพ';
    }
    return 'ไฟล์';
}

export function isImage(item) {
    return item.mime_type?.startsWith('image/');
}

export function buildFolderHierarchy(foldersList) {
    const map = {};
    const roots = [];

    foldersList.forEach((folder) => {
        map[folder.id] = { ...folder, children: [] };
    });

    foldersList.forEach((folder) => {
        if (folder.parent_id && map[folder.parent_id]) {
            map[folder.parent_id].children.push(map[folder.id]);
        } else {
            roots.push(map[folder.id]);
        }
    });

    return roots;
}
