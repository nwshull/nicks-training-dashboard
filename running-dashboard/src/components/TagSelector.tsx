"use client";
import { useState, useRef } from "react";
import { PRESET_TAGS } from "@/lib/types";

interface Props {
  activeTags: string[];
  onTagsChange: (tags: string[]) => void;
}

export default function TagSelector({ activeTags, onTagsChange }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [customTag, setCustomTag] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const toggleTag = (tag: string) => {
    if (activeTags.includes(tag)) {
      onTagsChange(activeTags.filter((t) => t !== tag));
    } else {
      onTagsChange([...activeTags, tag]);
    }
  };

  const addCustomTag = () => {
    const tag = customTag.trim().toLowerCase();
    if (tag && !activeTags.includes(tag)) {
      onTagsChange([...activeTags, tag]);
    }
    setCustomTag("");
  };

  return (
    <div className="relative">
      <div className="flex flex-wrap gap-1.5 items-center">
        {activeTags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
          >
            {tag}
            <button
              onClick={() => toggleTag(tag)}
              className="hover:text-blue-600 ml-0.5"
            >
              x
            </button>
          </span>
        ))}
        <button
          onClick={() => {
            setIsOpen(!isOpen);
            setTimeout(() => inputRef.current?.focus(), 100);
          }}
          className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
        >
          + tag
        </button>
      </div>

      {isOpen && (
        <div className="absolute z-10 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg p-3">
          <div className="flex gap-1 mb-2">
            <input
              ref={inputRef}
              type="text"
              value={customTag}
              onChange={(e) => setCustomTag(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addCustomTag();
                if (e.key === "Escape") setIsOpen(false);
              }}
              placeholder="Custom tag..."
              className="flex-1 text-sm px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-400"
            />
            <button
              onClick={addCustomTag}
              className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_TAGS.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-2 py-0.5 rounded-full text-xs font-medium transition-colors ${
                  activeTags.includes(tag)
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="mt-2 text-xs text-gray-400 hover:text-gray-600"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}
