import React from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Eye, EyeOff, Check } from 'lucide-react';
import { SectionType, SectionConfig } from '../types';

interface DraggableSectionListProps {
  sectionOrder: SectionType[];
  sectionConfigs: Record<SectionType, SectionConfig>;
  onReorder: (newOrder: SectionType[]) => void;
  onToggleSection: (section: SectionType) => void;
}

const SECTION_LABELS: Record<SectionType, string> = {
  summary: 'Professional Summary',
  experience: 'Work Experience',
  skills: 'Skills & Competencies',
  projects: 'Key Projects',
  education: 'Education',
  certifications: 'Certifications & Licenses',
  custom: 'Custom Section / Honors',
};

interface SortableItemProps {
  id: SectionType;
  config: SectionConfig;
  onToggle: (section: SectionType) => void;
}

const SortableItem: React.FC<SortableItemProps> = ({ id, config, onToggle }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
    opacity: isDragging ? 0.7 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
        config.enabled
          ? 'bg-[#F9F9F8] border-[#E5E5E1] shadow-none'
          : 'bg-[#F0F0EE] border-[#E5E5E1] opacity-50'
      }`}
    >
      <div className="flex items-center gap-3">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-1 hover:bg-white rounded text-[#CCCCCC] hover:text-[#888888] transition"
          title="Drag to reorder section"
        >
          <GripVertical className="w-4 h-4" />
        </button>
        <div>
          <span className="text-xs font-semibold text-[#1A1A1A] block">
            {config.title || SECTION_LABELS[id]}
          </span>
          <span className="text-[10px] text-[#888888] uppercase tracking-[0.5px]">{id}</span>
        </div>
      </div>

      <button
        onClick={() => onToggle(id)}
        className={`flex items-center justify-center text-center whitespace-nowrap gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition ${
          config.enabled
            ? 'bg-[#E0EEFF] text-[#3B82F6]'
            : 'bg-[#E5E5E1] text-[#888888]'
        }`}
      >
        {config.enabled ? (
          <>
            <Eye className="w-3.5 h-3.5" />
            <span>Visible</span>
          </>
        ) : (
          <>
            <EyeOff className="w-3.5 h-3.5" />
            <span>Hidden</span>
          </>
        )}
      </button>
    </div>
  );
};

export const DraggableSectionList: React.FC<DraggableSectionListProps> = ({
  sectionOrder,
  sectionConfigs,
  onReorder,
  onToggleSection,
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sectionOrder.indexOf(active.id as SectionType);
      const newIndex = sectionOrder.indexOf(over.id as SectionType);
      onReorder(arrayMove(sectionOrder, oldIndex, newIndex));
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[10px] uppercase tracking-[1px] text-[#888888] font-semibold">
          Drag & Drop Section Layout
        </h3>
        <span className="text-[10px] text-[#3B82F6] font-medium">
          Drag handles to reorder
        </span>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={sectionOrder} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {sectionOrder.map((sectionId) => (
              <SortableItem
                key={sectionId}
                id={sectionId}
                config={sectionConfigs[sectionId] || { id: sectionId, title: SECTION_LABELS[sectionId], enabled: true }}
                onToggle={onToggleSection}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
};
