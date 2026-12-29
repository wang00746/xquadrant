"use client";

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
          ? "border-[#8ab4ff] bg-[#1a2436] shadow-[0_14px_32px_rgba(0,0,0,0.58)]"
          : "border-white/[0.09] bg-[#151c29]"
      }`}
    >
      <button
        type="button"
        aria-label={`拖拽调整 ${item.title} 的排序`}
        title="按住拖拽排序 / 空格 + 方向键排序"
        {...attributes}
        {...listeners}
        className="flex h-9 w-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-[#8696b0] select-none hover:bg-[#8ab4ff]/12 hover:text-[#f5f7fb] active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <img
        src={item.img || "/assets/2.webp"}
        alt=""
        className={`h-11 w-11 shrink-0 rounded-lg bg-[#0b0f17] ${
          item.isIcon ? "object-contain p-1.5" : "object-cover"
        }`}
      />

      <div className="min-w-0 flex-1">
        <strong className="block truncate text-sm text-[#f5f7fb]">{item.title}</strong>
        <span className="block truncate text-xs text-[#98a6be]">{item.subtitle || item.type}</span>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {item.href && (
          <Link
            href={item.href}
            onClick={onClose}
            className="rounded-full border border-[#8ab4ff]/25 px-2.5 py-1 text-xs font-bold text-[#d8e0ee] no-underline hover:bg-[#8ab4ff]/15"
          >
            查看
          </Link>
        )}
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          className="cursor-pointer rounded-full border border-[#f6c453]/40 bg-[#f6c453]/12 px-2.5 py-1 text-xs font-bold text-[#f6c453] hover:bg-[#f6c453]/22"
        >
          移除
        </button>
      </div>
    </div>
  );
}

/**
 * 原装 @dnd-kit/core + @dnd-kit/sortable 收藏夹拖拽排序抽屉
 */
export function FavoritesDrawer() {
  const { favorites, drawerOpen, setDrawerOpen, reorderFavorites, removeFavorite, clearFavorites, user } = useApp();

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
          className="fixed inset-0 z-[150] flex items-center justify-center bg-[#04060b]/80 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="favDialogTitle"
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[82vh] w-full max-w-[600px] flex-col overflow-hidden rounded-[20px] border border-[#8ab4ff]/25 bg-[#0e141f] shadow-[0_24px_68px_rgba(0,0,0,0.68)]"
          >
            <div className="flex items-center justify-between border-b border-[#8ab4ff]/15 bg-[#101621] px-5 py-4">
              <h3 id="favDialogTitle" className="text-[18px] font-bold text-[#f5f7fb]">
                我的云端收藏夹
              </h3>
              <div className="flex items-center gap-2">
                {favorites.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void clearFavorites()}
                    className="cursor-pointer rounded-full border border-[#8ab4ff]/25 px-3 py-1 text-xs font-bold text-[#d8e0ee] hover:bg-[#8ab4ff]/15"
                  >
                    清空
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="关闭收藏夹"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#070a0f]/75 text-[#f5f7fb] hover:bg-white/15"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3 overflow-y-auto p-5">
              {!user && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#58a6ff]/30 bg-[#58a6ff]/10 px-3.5 py-2.5 text-xs text-[#d8e0ee]">
                  <span>当前以访客身份自动持久化至后端；登录账号可跨设备云端同步。</span>
                  <Link
                    href="/login"
                    onClick={() => setDrawerOpen(false)}
                    className="rounded-full bg-[#f5f7fb] px-3 py-1 text-xs font-bold text-[#070a0f] no-underline hover:bg-white"
                  >
                    登录 / 注册
                  </Link>
                </div>
              )}

              {favorites.length >= 2 && (
                <div className="rounded-lg border border-dashed border-[#8ab4ff]/20 bg-[#8ab4ff]/[0.05] px-3 py-1.5 text-xs text-[#8696b0]">
                  由 @dnd-kit 驱动：按住左侧 ⋮⋮ 把手拖拽或聚焦后按空格 + 方向键调整顺序，松手自动同步至后端。
                </div>
              )}

              {favorites.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#8696b0]">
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
