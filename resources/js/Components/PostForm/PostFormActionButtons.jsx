import { Link as LinkIcon, Plus, Trash2 } from 'lucide-react';

export default function PostFormActionButtons({ buttons = [], onChange }) {
    const addButton = (label = '', url = '') => {
        onChange([...(buttons || []), { label, url }]);
    };

    const updateButton = (index, field, value) => {
        const updated = [...(buttons || [])];
        if (updated[index]) {
            updated[index] = { ...updated[index], [field]: value };
            onChange(updated);
        }
    };

    const removeButton = (index) => {
        onChange((buttons || []).filter((_, i) => i !== index));
    };

    return (
        <div className="mt-6 border-t pt-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                <div>
                    <label className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                        <LinkIcon className="w-4 h-4 text-[#000080]" />
                        ปุ่มและลิงก์ใบสมัคร (Action Buttons)
                    </label>
                    <p className="text-xs text-slate-500 mt-0.5">
                        จะแสดงเป็นปุ่มกดท้ายบทความบน WordPress เสมอ สามารถตั้งค่าได้หลายปุ่ม
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => addButton()}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold bg-blue-50 text-[#000080] hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-md transition-colors shadow-2xs self-start sm:self-auto"
                >
                    <Plus className="w-3.5 h-3.5" />
                    เพิ่มปุ่ม
                </button>
            </div>

            {(buttons || []).length > 0 ? (
                <div className="space-y-2.5">
                    {(buttons || []).map((btn, index) => (
                        <div key={index} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50">
                            <div className="sm:w-5/12">
                                <input
                                    type="text"
                                    placeholder="ชื่อปุ่ม เช่น ดาวน์โหลดใบสมัคร"
                                    value={btn.label || ''}
                                    onChange={(e) => updateButton(index, 'label', e.target.value)}
                                    className="block w-full text-xs rounded-md border-gray-300 shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
                                />
                            </div>
                            <div className="sm:w-6/12">
                                <input
                                    type="text"
                                    placeholder="URL ปลายทาง (https://... หรือ {pdf_url})"
                                    value={btn.url || ''}
                                    onChange={(e) => updateButton(index, 'url', e.target.value)}
                                    className="block w-full text-xs rounded-md border-gray-300 shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
                                />
                            </div>
                            <div className="sm:w-1/12 flex items-center justify-end">
                                <button
                                    type="button"
                                    onClick={() => removeButton(index)}
                                    className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors"
                                    title="ลบปุ่มนี้"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50/60 p-4 text-center">
                    <p className="text-xs text-slate-500">ยังไม่มีการเพิ่มปุ่มใบสมัคร</p>
                    <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                        <button
                            type="button"
                            onClick={() => addButton('ดาวน์โหลดใบสมัคร (PDF)', '{pdf_url}')}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-white border border-slate-200 px-2.5 py-1 rounded hover:bg-slate-50 shadow-2xs"
                        >
                            <Plus className="w-3 h-3 text-[#000080]" />
                            ปุ่มดาวน์โหลดใบสมัคร
                        </button>
                        <button
                            type="button"
                            onClick={() => addButton('สมัครออนไลน์ (Google Forms)', 'https://')}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-white border border-slate-200 px-2.5 py-1 rounded hover:bg-slate-50 shadow-2xs"
                        >
                            <Plus className="w-3 h-3 text-[#000080]" />
                            ปุ่มสมัครออนไลน์
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
