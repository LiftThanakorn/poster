import { Copy, FileText, Folder, Home, Tag, X } from 'lucide-react';
import { resolveStorageUrl } from '@/Utils/media';
import { FOLDER_COLORS, formatBytes, formatDate, isImage } from './mediaUtils';

export default function MediaModals({
    isFolderModalOpen,
    setIsFolderModalOpen,
    editingFolder,
    folderForm,
    setFolderForm,
    handleFolderSubmit,
    allFolders,
    editingMediaItem,
    setEditingMediaItem,
    mediaEditForm,
    setMediaEditForm,
    handleSaveMediaEdit,
    categories,
    movingItem,
    setMovingItem,
    moveForm,
    setMoveForm,
    handleConfirmMove,
    previewItem,
    setPreviewItem,
    openEditMediaModal,
    copyUrl,
}) {
    return (
        <>
            {/* CREATE / EDIT FOLDER MODAL */}
            {isFolderModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-in fade-in">
                    <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h3 className="text-sm font-bold text-slate-900">
                                {editingFolder ? 'แก้ไขโฟลเดอร์' : 'สร้างโฟลเดอร์ใหม่'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setIsFolderModalOpen(false)}
                                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleFolderSubmit} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700">ชื่อโฟลเดอร์</label>
                                <input
                                    type="text"
                                    required
                                    autoFocus
                                    value={folderForm.name}
                                    onChange={(e) => setFolderForm({ ...folderForm, name: e.target.value })}
                                    placeholder="เช่น เอกสารคำสั่ง, ภาพกิจกรรม, ประชาสัมพันธ์"
                                    className="mt-1 w-full rounded-lg border-slate-300 text-xs focus:border-[#000080] focus:ring-[#000080]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">ตำแหน่งโฟลเดอร์แม่ (สร้างซ้อนใน)</label>
                                <select
                                    value={folderForm.parent_id}
                                    onChange={(e) => setFolderForm({ ...folderForm, parent_id: e.target.value })}
                                    className="w-full rounded-lg border-slate-300 text-xs focus:border-[#000080] focus:ring-[#000080]"
                                >
                                    <option value="">คลังหลัก (โฟลเดอร์ระดับบนสุด)</option>
                                    {allFolders
                                        .filter((f) => !editingFolder || f.id !== editingFolder.id)
                                        .map((f) => (
                                            <option key={f.id} value={f.id}>
                                                {f.full_path}
                                            </option>
                                        ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-2">สีของโฟลเดอร์</label>
                                <div className="flex items-center gap-2">
                                    {FOLDER_COLORS.map((color) => (
                                        <button
                                            key={color.hex}
                                            type="button"
                                            onClick={() => setFolderForm({ ...folderForm, color: color.hex })}
                                            className={`h-6 w-6 rounded-full border-2 transition ${
                                                folderForm.color === color.hex ? 'border-slate-800 scale-110 shadow-xs' : 'border-transparent hover:scale-105'
                                            }`}
                                            style={{ backgroundColor: color.hex }}
                                            title={color.label}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setIsFolderModalOpen(false)}
                                    className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-lg bg-[#000080] px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-900 shadow-xs"
                                >
                                    {editingFolder ? 'บันทึกการแก้ไข' : 'สร้างโฟลเดอร์'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* EDIT FILE METADATA MODAL */}
            {editingMediaItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-in fade-in">
                    <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h3 className="text-sm font-bold text-slate-900">แก้ไขชื่อและจัดหมวดหมู่ไฟล์</h3>
                            <button
                                type="button"
                                onClick={() => setEditingMediaItem(null)}
                                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSaveMediaEdit} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700">ชื่อไฟล์</label>
                                <input
                                    type="text"
                                    required
                                    value={mediaEditForm.original_name}
                                    onChange={(e) => setMediaEditForm({ ...mediaEditForm, original_name: e.target.value })}
                                    className="mt-1 w-full rounded-lg border-slate-300 text-xs focus:border-[#000080] focus:ring-[#000080]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">หมวดหมู่ของไฟล์</label>
                                <select
                                    value={mediaEditForm.category}
                                    onChange={(e) => setMediaEditForm({ ...mediaEditForm, category: e.target.value })}
                                    className="w-full rounded-lg border-slate-300 text-xs focus:border-[#000080] focus:ring-[#000080]"
                                >
                                    <option value="">ไม่ระบุหมวดหมู่</option>
                                    {categories.map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                    <option value="__custom__">+ กำหนดหมวดหมู่ใหม่...</option>
                                </select>

                                {mediaEditForm.category === '__custom__' && (
                                    <input
                                        type="text"
                                        placeholder="พิมพ์ชื่อหมวดหมู่ที่ต้องการ..."
                                        value={mediaEditForm.customCategory}
                                        onChange={(e) => setMediaEditForm({ ...mediaEditForm, customCategory: e.target.value })}
                                        className="mt-2 w-full rounded-lg border-slate-300 text-xs focus:border-[#000080] focus:ring-[#000080]"
                                    />
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setEditingMediaItem(null)}
                                    className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-lg bg-[#000080] px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-900 shadow-xs"
                                >
                                    บันทึกข้อมูล
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MOVE FILE TO FOLDER MODAL */}
            {movingItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-in fade-in">
                    <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h3 className="text-sm font-bold text-slate-900">ย้ายไฟล์ไปยังโฟลเดอร์...</h3>
                            <button
                                type="button"
                                onClick={() => setMovingItem(null)}
                                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="mt-3">
                            <p className="text-xs text-slate-500 truncate mb-3">
                                ไฟล์ที่เลือก: <strong className="text-slate-800">{movingItem.original_name}</strong>
                            </p>

                            <div className="space-y-1 max-h-60 overflow-y-auto border border-slate-200 rounded-lg p-2 bg-slate-50">
                                <label
                                    className={`flex items-center gap-2.5 rounded-lg p-2 text-xs font-medium cursor-pointer transition ${
                                        moveForm.folder_id === '' ? 'bg-blue-100 text-blue-900 font-bold' : 'hover:bg-white text-slate-700'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="destination_folder"
                                        value=""
                                        checked={moveForm.folder_id === ''}
                                        onChange={() => setMoveForm({ ...moveForm, folder_id: '' })}
                                        className="text-[#000080] focus:ring-[#000080]"
                                    />
                                    <Home className="h-4 w-4 text-blue-600" />
                                    <span>คลังหลัก (นอกโฟลเดอร์)</span>
                                </label>

                                {allFolders.map((folder) => (
                                    <label
                                        key={folder.id}
                                        className={`flex items-center gap-2.5 rounded-lg p-2 text-xs font-medium cursor-pointer transition ${
                                            moveForm.folder_id === String(folder.id) ? 'bg-blue-100 text-blue-900 font-bold' : 'hover:bg-white text-slate-700'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="destination_folder"
                                            value={String(folder.id)}
                                            checked={moveForm.folder_id === String(folder.id)}
                                            onChange={() => setMoveForm({ ...moveForm, folder_id: String(folder.id) })}
                                            className="text-[#000080] focus:ring-[#000080]"
                                        />
                                        <Folder className="h-4 w-4 fill-current" style={{ color: folder.color || '#EAB308' }} />
                                        <span className="truncate">{folder.full_path}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                            <button
                                type="button"
                                onClick={() => setMovingItem(null)}
                                className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                ยกเลิก
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmMove}
                                className="rounded-lg bg-[#000080] px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-900 shadow-xs"
                            >
                                ย้ายไฟล์มาที่นี่
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* PREVIEW FILE MODAL */}
            {previewItem && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs animate-in fade-in"
                    onClick={() => setPreviewItem(null)}
                >
                    <div
                        className="relative max-h-[90vh] max-w-4xl w-full overflow-hidden rounded-xl bg-white shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 bg-slate-50">
                            <div className="flex items-center gap-2 pr-4 min-w-0">
                                <span className="font-bold text-slate-900 truncate text-sm">
                                    {previewItem.original_name}
                                </span>
                                {previewItem.category && (
                                    <span className="inline-flex items-center gap-1 rounded bg-blue-100 text-blue-800 px-2 py-0.5 text-[11px] font-semibold shrink-0">
                                        <Tag className="h-2.5 w-2.5" />
                                        <span>{previewItem.category}</span>
                                    </span>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => setPreviewItem(null)}
                                className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="p-4 flex items-center justify-center max-h-[75vh] overflow-auto bg-slate-100">
                            {isImage(previewItem) ? (
                                <img
                                    src={resolveStorageUrl(previewItem)}
                                    alt={previewItem.original_name}
                                    className="max-h-[70vh] rounded object-contain shadow-xs"
                                />
                            ) : (
                                <div className="text-center p-8 bg-white rounded-xl shadow-xs border border-slate-200 max-w-md w-full">
                                    <FileText className="mx-auto h-16 w-16 text-rose-500" />
                                    <p className="mt-3 text-sm font-bold text-slate-800">{previewItem.original_name}</p>
                                    <p className="mt-1 text-xs text-slate-500">เอกสาร PDF พร้อมสำหรับเปิดดูหรือดาวน์โหลด</p>
                                    <div className="mt-5 flex items-center justify-center gap-2">
                                        <a
                                            href={previewItem.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#000080] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 shadow-xs"
                                        >
                                            <FileText className="h-4 w-4" />
                                            <span>เปิดอ่านเอกสาร PDF</span>
                                        </a>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
                            <div>
                                <span>{formatBytes(previewItem.file_size)}</span>
                                <span className="mx-2">•</span>
                                <span>{formatDate(previewItem.created_at)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const item = previewItem;
                                        setPreviewItem(null);
                                        openEditMediaModal(item);
                                    }}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    <Tag className="h-3.5 w-3.5 text-blue-600" />
                                    <span>จัดหมวดหมู่</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => copyUrl(previewItem)}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    <Copy className="h-3.5 w-3.5" />
                                    <span>คัดลอกลิงก์</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
