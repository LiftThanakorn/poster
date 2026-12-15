import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { FacebookIcon, WordPressIcon } from '@/Components/ChannelIcons';
import Dropdown from '@/Components/Dropdown';
import { Eye, Edit2, Trash2, MoreVertical } from 'lucide-react';
import { useEffect } from 'react';
import Swal from 'sweetalert2';

export default function Index({ auth, posts, currentStatus = 'all' }) {
    useEffect(() => {
        const hasActivePublishing = posts.data.some((post) =>
            ['publishing', 'queued', 'processing', 'retrying'].includes(post.status)
            || post.targets.some((target) => ['pending', 'queued', 'processing', 'retrying'].includes(target.status))
        );

        if (!hasActivePublishing) return;

        const timer = window.setInterval(() => {
            router.reload({ only: ['posts'], preserveScroll: true, preserveState: true });
        }, 1500);

        return () => window.clearInterval(timer);
    }, [posts.data]);

    const handleDelete = (post) => {
        const isPublished = post.targets.some(t => t.status === 'published');
        
        if (isPublished) {
            Swal.fire({
                title: 'ยืนยันการลบโพสต์?',
                text: 'โพสต์นี้ถูกเผยแพร่ไปแล้ว ต้องการลบจากระบบปลายทางด้วยหรือไม่?',
                icon: 'warning',
                showCancelButton: true,
                showDenyButton: true,
                confirmButtonColor: '#d33',
                denyButtonColor: '#f59e0b',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'ลบทั้งหมด (รวม FB/WP)',
                denyButtonText: 'ลบแค่ในระบบเรา',
                cancelButtonText: 'ยกเลิก',
            }).then((result) => {
                if (result.isConfirmed) {
                    router.delete(route('posts.destroy', { post: post.id, delete_external: 1 }), {
                        data: { delete_external: 1 },
                    });
                } else if (result.isDenied) {
                    router.delete(route('posts.destroy', { post: post.id, delete_external: 0 }), {
                        data: { delete_external: 0 },
                    });
                }
            });
        } else {
            Swal.fire({
                title: 'ยืนยันการลบ?',
                text: 'คุณแน่ใจหรือไม่ที่จะลบโพสต์นี้?',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'ใช่, ลบเลย',
                cancelButtonText: 'ยกเลิก'
            }).then((result) => {
                if (result.isConfirmed) {
                    router.delete(route('posts.destroy', post.id));
                }
            });
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">จัดการโพสต์ (Posts)</h2>}
        >
            <Head title="Posts" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900">ข่าวสารทั้งหมด</h3>
                                </div>
                                <div>
                                    <Link
                                        href={route('posts.create')}
                                        className="inline-flex items-center gap-1.5 bg-[#000080] text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-xs hover:bg-blue-900"
                                    >
                                        + สร้างโพสต์ใหม่
                                    </Link>
                                </div>
                            </div>

                            {/* Status Filter Tabs */}
                            <div className="flex flex-wrap items-center gap-1.5 border-b border-gray-100 pb-3 mb-4">
                                {[
                                    ['all', 'ทั้งหมด'],
                                    ['published', 'เผยแพร่แล้ว'],
                                    ['scheduled', 'ตั้งเวลาไว้'],
                                    ['draft', 'ฉบับร่าง'],
                                    ['failed', 'ต้องตรวจสอบ / ล้มเหลว'],
                                ].map(([val, label]) => (
                                    <Link
                                        key={val}
                                        href={route('posts.index', val === 'all' ? {} : { status: val })}
                                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                                            currentStatus === val
                                                ? 'bg-[#000080] text-white shadow-xs'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                    >
                                        {label}
                                    </Link>
                                ))}
                            </div>

                            {/* Desktop / Tablet Table (No horizontal scrollbar) */}
                            <div className="hidden md:block min-h-[340px]">
                                <table className="w-full table-fixed divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="w-[38%] px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                                            <th className="w-[11%] px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="w-[24%] px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Targets</th>
                                            <th className="w-[10%] px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                                            <th className="w-[17%] px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">จัดการ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {posts.data.length > 0 ? posts.data.map((post) => (
                                            <tr key={post.id} className="hover:bg-slate-50/70 transition-colors">
                                                <td className="px-4 py-3.5 text-sm font-medium text-gray-900 align-top">
                                                    <Link
                                                        href={route('posts.show', post.id)}
                                                        className="line-clamp-2 break-words hover:text-[#000080] transition-colors"
                                                        title={post.title}
                                                    >
                                                        {post.title}
                                                    </Link>
                                                </td>
                                                <td className="px-3 py-3.5 text-sm text-gray-500 align-top">
                                                    <span className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full break-all ${post.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                        {post.status}
                                                    </span>
                                                </td>
                                                <td className="px-3 py-3.5 text-sm text-gray-500 align-top">
                                                    <div className="flex flex-wrap items-center gap-1">
                                                        {post.targets.map(t => (
                                                            <span
                                                                key={t.id}
                                                                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                                                                    t.status === 'published'
                                                                        ? 'bg-emerald-50 text-emerald-700'
                                                                        : t.status === 'failed'
                                                                          ? 'bg-rose-50 text-rose-700'
                                                                          : t.status === 'processing' || t.status === 'queued'
                                                                            ? 'bg-blue-50 text-blue-700'
                                                                            : 'bg-slate-100 text-slate-700'
                                                                }`}
                                                            >
                                                                {t.channel === 'facebook' ? (
                                                                    <FacebookIcon className="h-3 w-3 shrink-0 text-[#1877F2]" />
                                                                ) : (
                                                                    <WordPressIcon className="h-3 w-3 shrink-0 text-[#21759B]" />
                                                                )}
                                                                <span className="truncate">
                                                                    {t.channel === 'facebook'
                                                                        ? 'Facebook'
                                                                        : (t.channel === 'wordpress_secondary'
                                                                            ? 'WP Web 2'
                                                                            : 'WP Web 1')}
                                                                </span>
                                                                <span className="text-[10px] opacity-75">({t.status})</span>
                                                            </span>
                                                        ))}
                                                    </div>
                                                </td>
                                                <td className="px-3 py-3.5 text-xs text-gray-500 align-top whitespace-nowrap">
                                                    {new Date(post.created_at).toLocaleDateString('th-TH')}
                                                </td>
                                                <td className="px-4 py-3.5 text-sm font-medium text-right align-top">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <Link
                                                            href={route('posts.show', post.id)}
                                                            className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-1.5 text-xs font-medium text-[#000080] hover:bg-blue-100 transition-colors"
                                                            title="ดูข้อมูล"
                                                        >
                                                            <Eye className="h-3.5 w-3.5 shrink-0" />
                                                            <span className="hidden lg:inline">ดูข้อมูล</span>
                                                        </Link>
                                                        <Link
                                                            href={route('posts.edit', post.id)}
                                                            className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 transition-colors"
                                                            title="แก้ไข"
                                                        >
                                                            <Edit2 className="h-3.5 w-3.5 shrink-0" />
                                                            <span className="hidden lg:inline">แก้ไข</span>
                                                        </Link>
                                                        <Dropdown>
                                                            <Dropdown.Trigger>
                                                                <button
                                                                    type="button"
                                                                    className="inline-flex items-center justify-center p-1.5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                                                                    title="เมนูเพิ่มเติม"
                                                                >
                                                                    <MoreVertical className="h-4 w-4" />
                                                                </button>
                                                            </Dropdown.Trigger>
                                                            <Dropdown.Content align="right" width="48" contentClasses="py-1 bg-white shadow-xl border border-slate-200 rounded-lg">
                                                                <Dropdown.Link
                                                                    href={route('posts.show', post.id)}
                                                                    className="flex items-center gap-2 px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 hover:text-[#000080]"
                                                                >
                                                                    <Eye className="h-3.5 w-3.5 text-[#000080]" />
                                                                    <span>ดูข้อมูล</span>
                                                                </Dropdown.Link>
                                                                <Dropdown.Link
                                                                    href={route('posts.edit', post.id)}
                                                                    className="flex items-center gap-2 px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                                                                >
                                                                    <Edit2 className="h-3.5 w-3.5 text-indigo-600" />
                                                                    <span>แก้ไข</span>
                                                                </Dropdown.Link>
                                                                <div className="border-t border-slate-100 my-1" />
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleDelete(post)}
                                                                    className="flex w-full items-center gap-2 px-3.5 py-2 text-xs text-rose-600 hover:bg-rose-50 text-left transition-colors"
                                                                >
                                                                    <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                                                                    <span>ลบ</span>
                                                                </button>
                                                            </Dropdown.Content>
                                                        </Dropdown>
                                                    </div>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">
                                                    ยังไม่มีข้อมูลโพสต์
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Card List (No horizontal scrollbar) */}
                            <div className="md:hidden divide-y divide-gray-200 border-t border-gray-100">
                                {posts.data.length > 0 ? posts.data.map((post) => (
                                    <div key={post.id} className="py-4 space-y-2.5">
                                        <div className="flex items-start justify-between gap-2">
                                            <Link
                                                href={route('posts.show', post.id)}
                                                className="text-sm font-semibold text-gray-900 break-words leading-snug hover:text-[#000080]"
                                            >
                                                {post.title}
                                            </Link>
                                            <span className={`shrink-0 px-2 py-0.5 inline-flex text-[11px] leading-5 font-semibold rounded-full ${post.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                {post.status}
                                            </span>
                                        </div>

                                        {post.targets.length > 0 && (
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                {post.targets.map(t => (
                                                    <span
                                                        key={t.id}
                                                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                                                            t.status === 'published'
                                                                ? 'bg-emerald-50 text-emerald-700'
                                                                : t.status === 'failed'
                                                                  ? 'bg-rose-50 text-rose-700'
                                                                  : t.status === 'processing' || t.status === 'queued'
                                                                    ? 'bg-blue-50 text-blue-700'
                                                                    : 'bg-slate-100 text-slate-700'
                                                        }`}
                                                    >
                                                        {t.channel === 'facebook' ? (
                                                            <FacebookIcon className="h-3 w-3 shrink-0 text-[#1877F2]" />
                                                        ) : (
                                                            <WordPressIcon className="h-3 w-3 shrink-0 text-[#21759B]" />
                                                        )}
                                                        <span>
                                                            {t.channel === 'facebook'
                                                                ? 'Facebook'
                                                                : (t.channel === 'wordpress_secondary'
                                                                    ? 'WP Web 2'
                                                                    : 'WP Web 1')}
                                                        </span>
                                                        <span className="text-[10px] opacity-75">({t.status})</span>
                                                    </span>
                                                ))}
                                            </div>
                                        )}

                                        <div className="flex items-center justify-between pt-1">
                                            <span className="text-xs text-gray-500">
                                                {new Date(post.created_at).toLocaleDateString('th-TH')}
                                            </span>
                                            <div className="flex items-center gap-1.5">
                                                <Link
                                                    href={route('posts.show', post.id)}
                                                    className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-[#000080] hover:bg-blue-100"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                    <span>ดู</span>
                                                </Link>
                                                <Link
                                                    href={route('posts.edit', post.id)}
                                                    className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                                                >
                                                    <Edit2 className="h-3.5 w-3.5" />
                                                    <span>แก้ไข</span>
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(post)}
                                                    className="inline-flex items-center justify-center rounded-md bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-100"
                                                    title="ลบ"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="py-6 text-center text-sm text-gray-500">
                                        ยังไม่มีข้อมูลโพสต์
                                    </div>
                                )}
                            </div>

                            {/* Pagination */}
                            {posts.links && posts.links.length > 3 && (
                                <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="text-xs text-slate-500">
                                        แสดง {posts.from || 0} ถึง {posts.to || 0} จากทั้งหมด {posts.total || 0} รายการ
                                    </div>
                                    <div className="flex flex-wrap items-center gap-1">
                                        {posts.links.map((link, idx) => (
                                            link.url ? (
                                                <Link
                                                    key={idx}
                                                    href={link.url}
                                                    preserveScroll
                                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                                                        link.active
                                                            ? 'bg-[#000080] text-white'
                                                            : 'text-slate-600 hover:bg-slate-100'
                                                    }`}
                                                />
                                            ) : (
                                                <span
                                                    key={idx}
                                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                                    className="cursor-not-allowed rounded-lg px-3 py-1.5 text-xs font-medium text-slate-300"
                                                />
                                            )
                                        ))}
                                    </div>
                                </div>
                            )}
                            
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
