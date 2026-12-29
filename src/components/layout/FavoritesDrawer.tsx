"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import type { FavoriteItem } from "@/lib/seed-data";

function SortableFavRow({
  item,
  onRemove,
  onClose,
}: {
  item: FavoriteItem;
  onRemove: (id: string) => void;
  onClose: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 30 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-fav-item-id={item.id}
      className={`flex items-center gap-3 rounded-xl border p-2.5 transition-colors ${
        isDragging
          ? "border-[#e8c589]/50 bg-[#1a1a1f] shadow-[0_14px_32px_rgba(0,0,0,0.65)]"
          : "border-white/[0.08] bg-[#141418]"
      }`}
    >
      <button
        type="button"
        aria-label={`拖拽调整 ${item.title} 的排序`}
        title="按住拖拽排序 / 空格 + 方向键排序"
        {...attributes}
        {...listeners}
        className="flex h-9 w-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-[#787882] select-none hover:bg-white/[0.06] hover:text-[#f5f5f7] active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <img
        src={item.img || "/assets/2.webp"}
        alt=""
        className={`h-11 w-11 shrink-0 rounded-lg bg-[#09090b] ${
          item.isIcon ? "object-contain p-1.5" : "object-cover"
        }`}
      />

      <div className="min-w-0 flex-1">
        <strong className="block truncate text-sm text-[#f5f5f7]">{item.title}</strong>
        <span className="block truncate text-xs text-[#9a9aa3]">{item.subtitle || item.type}</span>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {item.href && (
          <Link
            href={item.href}
            onClick={onClose}
            className="rounded-full border border-white/14 px-2.5 py-1 text-xs font-medium text-[#d2d2d7] no-underline hover:bg-white/10"
          >
            查看
          </Link>
        )}
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          className="cursor-pointer rounded-full border border-[#e8c589]/35 bg-[#e8c589]/10 px-2.5 py-1 text-xs font-medium text-[#e8c589] hover:bg-[#e8c589]/20"
        >
          移除
        </button>
      </div>
    </div>
  );
}

/**
 * 原装 @dnd-kit/core + @dnd-kit/sortable 收藏夹拖拽排序抽屉（支持 Esc 关闭）
 */
export function FavoritesDrawer() {
  const { favorites, drawerOpen, setDrawerOpen, reorderFavorites, removeFavorite, clearFavorites, user } = useApp();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, setDrawerOpen]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = favorites.findIndex((i) => i.id === active.id);
    const newIndex = favorites.findIndex((i) => i.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const nextOrder = arrayMove(favorites, oldIndex, newIndex).map((i) => i.id);
    void reorderFavorites(nextOrder);
  };

  return (
    <AnimatePresence>
      {drawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-[150] flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="favDialogTitle"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[82vh] w-full max-w-[600px] flex-col overflow-hidden rounded-[22px] border border-white/12 bg-[#0d0d10]"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#101014] px-5 py-4">
              <h3 id="favDialogTitle" className="text-[17px] font-semibold text-[#f5f5f7]">
                我的收藏夹
              </h3>
              <div className="flex items-center gap-2">
                {favorites.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void clearFavorites()}
                    className="cursor-pointer rounded-full border border-white/14 px-3 py-1 text-xs font-medium text-[#d2d2d7] hover:bg-white/10"
                  >
                    清空
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="关闭收藏夹"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#f5f5f7] hover:bg-white/12"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3 overflow-y-auto p-5">
              {!user && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e8c589]/25 bg-[#e8c589]/[0.07] px-3.5 py-2.5 text-xs text-[#f3d7a5]">
                  <span>当前收藏仅保存在本设备；登录账号后可跨设备同步。</span>
                  <Link
                    href="/login"
                    onClick={() => setDrawerOpen(false)}
                    className="rounded-full bg-[#e8c589] px-3 py-1 text-xs font-semibold text-[#09090b] no-underline hover:bg-[#f3d7a5]"
                  >
                    登录 / 注册
                  </Link>
                </div>
              )}

              {favorites.length >= 2 && (
                <div className="rounded-lg border border-dashed border-white/12 bg-white/[0.02] px-3 py-1.5 text-xs text-[#787882]">
                  按住左侧 ⋮⋮ 把手可拖拽调整顺序，也支持键盘空格键 + 方向键排序。
                </div>
              )}

              {favorites.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#787882]">
                  还没有收藏内容。点击任意 AI 卡片、科学影像或 NASA 实时影像上的「收藏」即可保存到这里。
                </div>
              ) : (
                <DndContext
                  id="favorites-dnd"
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext items={favorites.map((i) => i.id)} strategy={verticalListSortingStrategy}>
                    <div className="flex flex-col gap-2.5">
                      {favorites.map((item) => (
                        <SortableFavRow
                          key={item.id}
                          item={item}
                          onRemove={(id) => void removeFavorite(id)}
                          onClose={() => setDrawerOpen(false)}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
