import React, { memo, useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import '../../styles/index.css';


import CourseDashboard from '../../organisms/CourseDashboard';



const CourseNode = memo(({ data }) => {


  function handleClick() {
    if (data.onNodeClick) {
      data.onNodeClick(data.label);
    }
  }

  return (
    <div className="border bg-white shadow-md rounded-md p-4 pr-8 text-center relative w-[260px] max-w-[260px] break-words"

    onClick={handleClick}
    >
      {data.onRemove && (
        <button
          type="button"
          aria-label={`Remove ${data.name || data.label}`}
          title="Remove from plan"
          className="absolute top-1 right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs leading-none shadow hover:bg-red-600"
          onClick={(e) => { e.stopPropagation(); data.onRemove(data.label); }}
        >
          ×
        </button>
      )}
      {/* Top Handle (Target only) */}
      <Handle 
        type="target" 
        position={Position.Top} 
        id="top-target"
        className="w-3 h-3 bg-blue-500"
      />

      <div className="font-semibold text-gray-800">{data.name}</div>
      {data.label && (
        <div className="text-sm text-gray-600">{data.label}</div>
      )}

      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="bottom-source"
        className="w-3 h-3 bg-blue-500"
      />

      <Handle 
        type="target" 
        position={Position.Bottom} 
        id="bottom-target"
        className="w-3 h-3 bg-blue-500"
      />
    </div>
  );
});

CourseNode.displayName = 'CourseNode';

export default CourseNode;