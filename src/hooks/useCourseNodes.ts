import { useEffect, useRef } from 'react';
import { CourseNode } from '../atoms/types/course.types';
// import { Node } from '@xyflow/react';
import { saveFlow, loadFlow, resetFlow } from '../utils/saveCourses';

export const useCourseNodes = (
  addedCardsCodes: string[],
  nodes: CourseNode[],
  courseMap: Map<string, any>,
  handleNodeClick: (nodeId: string) => void,
  handleRemove: (code: string) => void,
  setNodes: (nodes: CourseNode[] | ((nodes: CourseNode[]) => CourseNode[])) => void,
  setEdges: (edges: any[]) => void
) => {
  const handleNodeClickRef = useRef(handleNodeClick);
  handleNodeClickRef.current = handleNodeClick;
  const handleRemoveRef = useRef(handleRemove);
  handleRemoveRef.current = handleRemove;
  // Handle saving the current flow state
  const handleSave = () => {
    saveFlow(nodes, []);
  };

  // Handle restoring the saved flow state
  const handleRestore = () => {
    const savedFlow = loadFlow();
    if (savedFlow.nodes.length > 0) {
      setNodes(savedFlow.nodes as CourseNode[]);
      setEdges(savedFlow.edges);
    }
  };

  // Handle resetting the flow state
  const handleReset = () => {
    resetFlow();
    setNodes([]);
    setEdges([]);
  };

  // Only create new nodes when courses are added or removed
  useEffect(() => {
    setNodes((currentNodes) => {
      const courseNodes = addedCardsCodes.map((code) => {
        const existingNode = currentNodes.find((n) => n.id === code);
        const courseName = courseMap.get(code)?.courseName;

        if (existingNode) {
          return {
            ...existingNode,
            data: {
              label: code,
              name: courseName,
              onNodeClick: handleNodeClickRef.current,
              onRemove: handleRemoveRef.current,
            },
            type: 'Course',
            targetPosition: 'top',
          } as CourseNode;
        }

        // Place by the course's position in the plan, not relative to whatever
        // node happens to be last: a card is ~260px wide, so the old +100 offset
        // dropped every new course on top of the previous one, and dragging the
        // last card moved the next one with it.
        const index = Math.max(0, addedCardsCodes.indexOf(code));
        const column = index % 4;
        const row = Math.floor(index / 4);

        return {
          id: code,
          position: {
            x: column * 300,
            y: row * 230,
          },
          data: {
            label: code,
            name: courseName,
            onNodeClick: handleNodeClickRef.current,
              onRemove: handleRemoveRef.current,
          },
          draggable: true,
          type: 'Course',
          targetPosition: 'top',
        } as CourseNode;
      });

      const orNodes = currentNodes.filter((node) => node.id.startsWith('OR_'));
      return [...courseNodes, ...orNodes];
    });
  }, [addedCardsCodes, courseMap, setNodes]);

  return {
    handleSave,
    handleRestore,
    handleReset
  };
}; 