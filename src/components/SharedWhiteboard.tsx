import React, { useRef, useState, useEffect } from 'react';
import { 
  FolderGit2, 
  Trash2, 
  Square, 
  Circle, 
  Minus, 
  Type as FontIcon, 
  Eraser, 
  Palette, 
  RefreshCw, 
  Download, 
  Users, 
  Sparkles, 
  Bot, 
  Info,
  Layers,
  ArrowRight,
  Plus,
  StickyNote as NoteIcon,
  MousePointer,
  HelpCircle,
  Clock,
  Play
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Stroke {
  points: { x: number; y: number }[];
  color: string;
  width: number;
  tool: 'pen' | 'eraser';
  senderId: string;
}

interface BoardShape {
  id: string;
  type: 'line' | 'rect' | 'circle' | 'text';
  x: number;
  y: number;
  w: number;
  h: number;
  text?: string;
  color: string;
  width: number;
  senderId: string;
}

interface StickyNote {
  id: string;
  text: string;
  x: number;
  y: number;
  color: 'yellow' | 'pink' | 'cyan' | 'green';
  senderId: string;
}

interface RemoteCursor {
  userId: string;
  userName: string;
  role: string;
  x: number;
  y: number;
  color: string;
  lastUpdated: number;
}

interface SharedWhiteboardProps {
  contractId: string;
  projectName: string;
  user: {
    name: string;
    id?: string;
  };
  role: 'freelancer' | 'client' | 'company';
  onClose?: () => void;
}

export default function SharedWhiteboard({
  contractId,
  projectName,
  user,
  role,
  onClose
}: SharedWhiteboardProps) {
  
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  
  // Unique sender ID for this whiteboard tab session to avoid drawing duplicate own events
  const [myUserId] = useState(() => `user-${Date.now()}-${Math.floor(Math.random() * 1000)}`);
  
  // States
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [shapes, setShapes] = useState<BoardShape[]>([]);
  const [stickies, setStickies] = useState<StickyNote[]>([]);
  const [activeUsers, setActiveUsers] = useState<{ userId: string; userName: string; role: string }[]>([]);
  const [remoteCursors, setRemoteCursors] = useState<Record<string, RemoteCursor>>({});
  
  // Active drawing configuration
  const [activeTool, setActiveTool] = useState<'pen' | 'eraser' | 'line' | 'rect' | 'circle' | 'text' | 'sticky' | 'cursor'>('pen');
  const [activeColor, setActiveColor] = useState('#00FF94');
  const [activeWidth, setActiveWidth] = useState(3);
  const [stickyColor, setStickyColor] = useState<'yellow' | 'pink' | 'cyan' | 'green'>('yellow');
  
  // Mouse tracking for local drawing
  const [isDrawing, setIsDrawing] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startY, setStartY] = useState(0);
  const [currentX, setCurrentX] = useState(0);
  const [currentY, setCurrentY] = useState(0);
  const [currentPoints, setCurrentPoints] = useState<{ x: number; y: number }[]>([]);
  
  // Dragging Sticky Note state
  const [draggingStickyId, setDraggingStickyId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  // AI Roadmap input modal state
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('Develop an end-to-end multi-agent retrieval system with LangGraph and Qdrant');
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  // Text Input popup state
  const [textInputPopup, setTextInputPopup] = useState<{ x: number; y: number } | null>(null);
  const [textInputVal, setTextInputVal] = useState('');

  // Random color for my cursor
  const [myCursorColor] = useState(() => {
    const colors = ['#00FF94', '#FF00EA', '#00F0FF', '#FFB800', '#FF3B30', '#AF52DE'];
    return colors[Math.floor(Math.random() * colors.length)];
  });

  // Load from local storage on mount as backup
  useEffect(() => {
    try {
      const savedStrokes = localStorage.getItem(`whiteboard_strokes_${contractId}`);
      const savedShapes = localStorage.getItem(`whiteboard_shapes_${contractId}`);
      const savedStickies = localStorage.getItem(`whiteboard_stickies_${contractId}`);
      if (savedStrokes) setStrokes(JSON.parse(savedStrokes));
      if (savedShapes) setShapes(JSON.parse(savedShapes));
      if (savedStickies) setStickies(JSON.parse(savedStickies));
    } catch (e) {
      console.error('Failed to load cached board state:', e);
    }
  }, [contractId]);

  // Save to local storage on mutation
  useEffect(() => {
    localStorage.setItem(`whiteboard_strokes_${contractId}`, JSON.stringify(strokes));
  }, [strokes, contractId]);
  
  useEffect(() => {
    localStorage.setItem(`whiteboard_shapes_${contractId}`, JSON.stringify(shapes));
  }, [shapes, contractId]);

  useEffect(() => {
    localStorage.setItem(`whiteboard_stickies_${contractId}`, JSON.stringify(stickies));
  }, [stickies, contractId]);

  // Connect WebSockets
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}`;
    
    const socket = new WebSocket(wsUrl);
    socketRef.current = socket;

    socket.onopen = () => {
      console.log('Connected to whiteboard communication tunnel');
      // Join project room
      socket.send(JSON.stringify({
        type: 'join',
        payload: {
          roomId: `room-whiteboard-${contractId}`,
          userId: myUserId,
          userName: user.name,
          role: role
        }
      }));

      // Request whiteboard sync from any active peers
      socket.send(JSON.stringify({
        type: 'whiteboard_request_sync',
        senderId: myUserId
      }));
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        // Handle Presence list updates
        if (data.type === 'presence_update') {
          const { activeUsers } = data.payload;
          setActiveUsers(activeUsers || []);
        }
        
        // Handle syncing state when someone requests it
        else if (data.type === 'whiteboard_request_sync' && data.senderId !== myUserId) {
          // If we are already established, share our state with the new joiner
          if (strokes.length > 0 || shapes.length > 0 || stickies.length > 0) {
            socket.send(JSON.stringify({
              type: 'whiteboard_sync_response',
              targetId: data.senderId,
              payload: {
                strokes,
                shapes,
                stickies
              }
            }));
          }
        }
        
        // Handle receiving sync response
        else if (data.type === 'whiteboard_sync_response' && data.targetId === myUserId) {
          const { strokes: rStrokes, shapes: rShapes, stickies: rStickies } = data.payload;
          if (rStrokes) setStrokes(rStrokes);
          if (rShapes) setShapes(rShapes);
          if (rStickies) setStickies(rStickies);
        }

        // Handle drawing events
        else if (data.type === 'draw_event' && data.senderId !== myUserId) {
          const { action, stroke, shape, sticky, id } = data.payload;
          
          if (action === 'draw_stroke') {
            setStrokes(prev => [...prev, stroke]);
          } 
          else if (action === 'add_shape') {
            setShapes(prev => [...prev, shape]);
          } 
          else if (action === 'clear_board') {
            setStrokes([]);
            setShapes([]);
            setStickies([]);
          } 
          else if (action === 'add_sticky') {
            setStickies(prev => [...prev, sticky]);
          }
          else if (action === 'update_sticky') {
            setStickies(prev => prev.map(s => s.id === sticky.id ? { ...s, text: sticky.text, x: sticky.x, y: sticky.y } : s));
          }
          else if (action === 'delete_sticky') {
            setStickies(prev => prev.filter(s => s.id !== id));
          }
        }
        
        // Handle remote cursor tracking
        else if (data.type === 'cursor_move' && data.senderId !== myUserId) {
          const { x, y, userName, role: uRole, color } = data.payload;
          setRemoteCursors(prev => ({
            ...prev,
            [data.senderId]: {
              userId: data.senderId,
              userName,
              role: uRole,
              x,
              y,
              color,
              lastUpdated: Date.now()
            }
          }));
        }

      } catch (err) {
        console.error('Error handling WebSocket whiteboard event:', err);
      }
    };

    socket.onerror = (err) => {
      console.error('Whiteboard WebSocket error:', err);
    };

    socket.onclose = () => {
      console.log('Whiteboard WebSocket tunnel disconnected');
    };

    // Periodically prune stale cursors (older than 10 seconds)
    const interval = setInterval(() => {
      setRemoteCursors(prev => {
        const copy = { ...prev };
        const now = Date.now();
        let changed = false;
        Object.keys(copy).forEach(k => {
          if (now - copy[k].lastUpdated > 10000) {
            delete copy[k];
            changed = true;
          }
        });
        return changed ? copy : prev;
      });
    }, 4000);

    return () => {
      clearInterval(interval);
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [contractId]);

  // Redraw loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Redraw entire board
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw tech-blueprint coordinate grids
    ctx.strokeStyle = '#ffffff04';
    ctx.lineWidth = 1;
    const gridSpacing = 30;
    for (let x = 0; x < canvas.width; x += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Draw completed freehand strokes
    strokes.forEach(stroke => {
      if (stroke.points.length < 1) return;
      ctx.strokeStyle = stroke.tool === 'eraser' ? '#0a0a0a' : stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      ctx.stroke();
    });

    // Draw active drawing points in progress
    if (currentPoints.length > 0) {
      ctx.strokeStyle = activeTool === 'eraser' ? '#0a0a0a' : activeColor;
      ctx.lineWidth = activeWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(currentPoints[0].x, currentPoints[0].y);
      for (let i = 1; i < currentPoints.length; i++) {
        ctx.lineTo(currentPoints[i].x, currentPoints[i].y);
      }
      ctx.stroke();
    }

    // Draw shapes
    shapes.forEach(shape => {
      ctx.strokeStyle = shape.color;
      ctx.fillStyle = shape.color + '15'; // slight tint background
      ctx.lineWidth = shape.width;

      if (shape.type === 'rect') {
        ctx.beginPath();
        ctx.rect(shape.x, shape.y, shape.w, shape.h);
        ctx.fill();
        ctx.stroke();

        if (shape.text) {
          ctx.fillStyle = '#ffffff';
          ctx.font = '9px monospace';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          const lines = shape.text.split('\n');
          let textY = shape.y + 10;
          lines.forEach(l => {
            ctx.fillText(l, shape.x + 10, textY);
            textY += 14;
          });
        }
      } 
      else if (shape.type === 'circle') {
        ctx.beginPath();
        const rx = shape.w / 2;
        const ry = shape.h / 2;
        const cx = shape.x + rx;
        const cy = shape.y + ry;
        ctx.ellipse(cx, cy, Math.abs(rx), Math.abs(ry), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (shape.text) {
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(shape.text, cx, cy);
          ctx.textAlign = 'left'; // reset
        }
      } 
      else if (shape.type === 'line') {
        ctx.beginPath();
        ctx.moveTo(shape.x, shape.y);
        ctx.lineTo(shape.x + shape.w, shape.y + shape.h);
        ctx.stroke();
      }
    });

    // Draw shapes in preview while dragging/drawing
    if (isDrawing && ['rect', 'circle', 'line'].includes(activeTool)) {
      ctx.strokeStyle = activeColor;
      ctx.fillStyle = activeColor + '10';
      ctx.lineWidth = activeWidth;
      const w = currentX - startX;
      const h = currentY - startY;

      if (activeTool === 'rect') {
        ctx.beginPath();
        ctx.rect(startX, startY, w, h);
        ctx.fill();
        ctx.stroke();
      } 
      else if (activeTool === 'circle') {
        ctx.beginPath();
        const rx = w / 2;
        const ry = h / 2;
        ctx.ellipse(startX + rx, startY + ry, Math.abs(rx), Math.abs(ry), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } 
      else if (activeTool === 'line') {
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(currentX, currentY);
        ctx.stroke();
      }
    }

  }, [strokes, currentPoints, shapes, isDrawing, activeColor, activeTool, activeWidth, startX, startY, currentX, currentY]);

  // WebSocket broadcast helper
  const broadcastDrawEvent = (payload: any) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        type: 'draw_event',
        senderId: myUserId,
        payload
      }));
    }
  };

  // Broadcast mouse/cursor position
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setCurrentX(x);
    setCurrentY(y);

    // Throttle cursor broadcast
    if (Math.random() < 0.2) {
      if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({
          type: 'cursor_move',
          senderId: myUserId,
          payload: {
            x,
            y,
            userName: user.name,
            role,
            color: myCursorColor
          }
        }));
      }
    }

    if (!isDrawing) return;

    if (activeTool === 'pen' || activeTool === 'eraser') {
      setCurrentPoints(prev => [...prev, { x, y }]);
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setStartX(x);
    setStartY(y);
    setCurrentX(x);
    setCurrentY(y);
    setIsDrawing(true);

    if (activeTool === 'pen' || activeTool === 'eraser') {
      setCurrentPoints([{ x, y }]);
    } 
    else if (activeTool === 'text') {
      setTextInputPopup({ x, y });
      setIsDrawing(false);
    }
    else if (activeTool === 'sticky') {
      const newSticky: StickyNote = {
        id: `sticky-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        text: 'New Roadmap Note',
        x: x - 60,
        y: y - 50,
        color: stickyColor,
        senderId: myUserId
      };
      setStickies(prev => [...prev, newSticky]);
      broadcastDrawEvent({ action: 'add_sticky', sticky: newSticky });
      setIsDrawing(false);
      setActiveTool('cursor');
    }
  };

  const handleMouseUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    if ((activeTool === 'pen' || activeTool === 'eraser') && currentPoints.length > 0) {
      const newStroke: Stroke = {
        points: currentPoints,
        color: activeColor,
        width: activeWidth,
        tool: activeTool,
        senderId: myUserId
      };
      setStrokes(prev => [...prev, newStroke]);
      broadcastDrawEvent({ action: 'draw_stroke', stroke: newStroke });
      setCurrentPoints([]);
    } 
    else if (['rect', 'circle', 'line'].includes(activeTool)) {
      const w = currentX - startX;
      const h = currentY - startY;
      
      const newShape: BoardShape = {
        id: `shape-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        type: activeTool as any,
        x: startX,
        y: startY,
        w,
        h,
        color: activeColor,
        width: activeWidth,
        senderId: myUserId
      };
      setShapes(prev => [...prev, newShape]);
      broadcastDrawEvent({ action: 'add_shape', shape: newShape });
    }
  };

  const clearCanvas = () => {
    if (confirm('Clear the whiteboard for all real-time connected users?')) {
      setStrokes([]);
      setShapes([]);
      setStickies([]);
      broadcastDrawEvent({ action: 'clear_board' });
    }
  };

  // Sticky notes drag events
  const handleStickyMouseDown = (stickyId: string, e: React.MouseEvent) => {
    if (activeTool !== 'cursor') return;
    e.stopPropagation();
    const sticky = stickies.find(s => s.id === stickyId);
    if (!sticky) return;

    setDraggingStickyId(stickyId);
    setDragOffset({
      x: e.clientX - sticky.x,
      y: e.clientY - sticky.y
    });
  };

  const handleGlobalMouseMove = (e: React.MouseEvent) => {
    if (!draggingStickyId) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    
    // Calculate relative coordinates in bounds
    let x = e.clientX - dragOffset.x;
    let y = e.clientY - dragOffset.y;

    // Bounds checking
    x = Math.max(10, Math.min(x, canvas.width - 150));
    y = Math.max(10, Math.min(y, canvas.height - 120));

    setStickies(prev => prev.map(s => {
      if (s.id === draggingStickyId) {
        const updated = { ...s, x, y };
        // Throttle WebSocket updates
        if (Math.random() < 0.2) {
          broadcastDrawEvent({ action: 'update_sticky', sticky: updated });
        }
        return updated;
      }
      return s;
    }));
  };

  const handleGlobalMouseUp = () => {
    if (draggingStickyId) {
      const finalized = stickies.find(s => s.id === draggingStickyId);
      if (finalized) {
        broadcastDrawEvent({ action: 'update_sticky', sticky: finalized });
      }
      setDraggingStickyId(null);
    }
  };

  const handleStickyTextChange = (id: string, text: string) => {
    setStickies(prev => prev.map(s => {
      if (s.id === id) {
        const updated = { ...s, text };
        broadcastDrawEvent({ action: 'update_sticky', sticky: updated });
        return updated;
      }
      return s;
    }));
  };

  const deleteSticky = (id: string) => {
    setStickies(prev => prev.filter(s => s.id !== id));
    broadcastDrawEvent({ action: 'delete_sticky', id });
  };

  // Save text element
  const handleSaveTextPopup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInputPopup || !textInputVal.trim()) {
      setTextInputPopup(null);
      return;
    }

    const lines = textInputVal.split('\n');
    const longestLine = Math.max(...lines.map(l => l.length));
    const width = Math.max(120, longestLine * 7 + 20);
    const height = lines.length * 15 + 24;

    const newShape: BoardShape = {
      id: `shape-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type: 'rect',
      x: textInputPopup.x,
      y: textInputPopup.y,
      w: width,
      h: height,
      text: textInputVal,
      color: activeColor,
      width: 1, // thin border for text boxes
      senderId: myUserId
    };

    setShapes(prev => [...prev, newShape]);
    broadcastDrawEvent({ action: 'add_shape', shape: newShape });

    setTextInputVal('');
    setTextInputPopup(null);
    setActiveTool('cursor');
  };

  // Export board as an Image
  const handleExportBoard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Create temporary link
    const link = document.createElement('a');
    link.download = `whiteboard-roadmap-${contractId}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  // Initialize pre-defined sprint/roadmap templates
  const loadSprintTemplate = (templateType: 'kanban' | 'gantt' | 'milestones') => {
    if (!confirm('Loading a layout template will clear the active board. Proceed?')) return;
    
    setStrokes([]);
    setShapes([]);
    setStickies([]);
    broadcastDrawEvent({ action: 'clear_board' });

    if (templateType === 'kanban') {
      const newShapes: BoardShape[] = [
        { id: 'kb1', type: 'rect', x: 40, y: 50, w: 260, h: 400, color: '#00F0FF', width: 2, text: 'BACKLOG /\nREQUIREMENTS PROTOCOL', senderId: myUserId },
        { id: 'kb2', type: 'rect', x: 320, y: 50, w: 260, h: 400, color: '#FFB800', width: 2, text: 'IN DEV DEVELOPMENT /\nACTIVE SPRINT LOOP', senderId: myUserId },
        { id: 'kb3', type: 'rect', x: 600, y: 50, w: 260, h: 400, color: '#00FF94', width: 2, text: 'COMPLETED AUDIT /\nVERIFIED ESCROW RELEASES', senderId: myUserId }
      ];
      setShapes(newShapes);
      newShapes.forEach(s => broadcastDrawEvent({ action: 'add_shape', shape: s }));

      const newStickies: StickyNote[] = [
        { id: 'kbst1', text: 'Define LangGraph Swarm\nOrchestrator Architecture', x: 60, y: 120, color: 'cyan', senderId: myUserId },
        { id: 'kbst2', text: 'Fine-tune local LLaMA\nweights & parameters', x: 340, y: 120, color: 'yellow', senderId: myUserId },
        { id: 'kbst3', text: 'Pass SOC-2 system audits', x: 620, y: 120, color: 'green', senderId: myUserId }
      ];
      setStickies(newStickies);
      newStickies.forEach(st => broadcastDrawEvent({ action: 'add_sticky', sticky: st }));
    } 
    else if (templateType === 'gantt') {
      const newShapes: BoardShape[] = [
        { id: 'gt1', type: 'rect', x: 40, y: 60, w: 820, h: 40, color: '#ffffff', width: 1, text: 'SIGHTLINE TIMELINE: SPRINT STAGE DELIVERABLES', senderId: myUserId },
        
        { id: 'gt-bar1', type: 'rect', x: 100, y: 140, w: 220, h: 45, color: '#FF00EA', width: 2, text: 'WEEK 1: INFRASTRUCTURE SETUP\n- Dockerize CUDA nodes\n- Seed DB structures', senderId: myUserId },
        { id: 'gt-bar2', type: 'rect', x: 340, y: 220, w: 250, h: 45, color: '#00F0FF', width: 2, text: 'WEEK 2: MODEL FINE-TUNING\n- Supervised Fine-Tuning\n- LoRA adapter binding', senderId: myUserId },
        { id: 'gt-bar3', type: 'rect', x: 610, y: 300, w: 220, h: 45, color: '#00FF94', width: 2, text: 'WEEK 3: PLATFORM DELIVERY\n- Compliance auditing\n- Deploy production endpoints', senderId: myUserId }
      ];
      setShapes(newShapes);
      newShapes.forEach(s => broadcastDrawEvent({ action: 'add_shape', shape: s }));
    }
    else if (templateType === 'milestones') {
      const newShapes: BoardShape[] = [
        { id: 'ms1', type: 'circle', x: 120, y: 150, w: 140, h: 140, color: '#FFB800', width: 3, text: 'MILESTONE 1\nRequirements &\nPrototypes Signed\n[30% RELEASE]', senderId: myUserId },
        { id: 'ms2', type: 'circle', x: 380, y: 150, w: 140, h: 140, color: '#00F0FF', width: 3, text: 'MILESTONE 2\nCore Model SFT\nIntegrations Complete\n[40% RELEASE]', senderId: myUserId },
        { id: 'ms3', type: 'circle', x: 640, y: 150, w: 140, h: 140, color: '#00FF94', width: 3, text: 'MILESTONE 3\nCompliance Passed\nProduction Handoff\n[30% RELEASE]', senderId: myUserId }
      ];
      setShapes(newShapes);
      newShapes.forEach(s => broadcastDrawEvent({ action: 'add_shape', shape: s }));
    }
  };

  // Generate Roadmap via backend Gemini Endpoint
  const handleGenerateAiRoadmap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    setIsAiLoading(true);
    try {
      const response = await fetch('/api/generate-whiteboard-roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt,
          projectName: projectName
        })
      });

      if (!response.ok) {
        throw new Error('Failed to load roadmap blueprint.');
      }

      const data = await response.json();
      
      if (data && Array.isArray(data.phases)) {
        // Clear active board for pristine rendering
        setStrokes([]);
        setShapes([]);
        setStickies([]);
        broadcastDrawEvent({ action: 'clear_board' });

        const newShapes: BoardShape[] = [];
        const newStickies: StickyNote[] = [];

        // Add a giant header title
        const headerShape: BoardShape = {
          id: 'ai-header',
          type: 'rect',
          x: 40,
          y: 30,
          w: 820,
          h: 40,
          color: '#00FF94',
          width: 1,
          text: `AI GENERATED ROADMAP SPECS: ${projectName.toUpperCase()}\nFOCUS: ${aiPrompt.toUpperCase()}`,
          senderId: myUserId
        };
        newShapes.push(headerShape);

        // Convert phases to shapes and tasks to sticky notes
        data.phases.forEach((phase: any, index: number) => {
          const px = phase.x || (60 + index * 260);
          const py = phase.y || 110;
          const pw = phase.w || 220;
          const ph = phase.h || 140;
          const pColor = phase.color || '#00FF94';

          const phaseShape: BoardShape = {
            id: `ai-phase-${index}`,
            type: 'rect',
            x: px,
            y: py,
            w: pw,
            h: ph,
            color: pColor,
            width: 2,
            text: `${phase.title.toUpperCase()}\nStatus: ${phase.status}\n---------------------------`,
            senderId: myUserId
          };
          newShapes.push(phaseShape);

          // Add tasks as sticky notes aligned underneath
          if (Array.isArray(phase.tasks)) {
            phase.tasks.forEach((task: string, tIndex: number) => {
              const noteColor = index % 3 === 0 ? 'cyan' : index % 3 === 1 ? 'yellow' : 'pink';
              newStickies.push({
                id: `ai-task-${index}-${tIndex}`,
                text: task,
                x: px + 10,
                y: py + 50 + (tIndex * 30),
                color: noteColor,
                senderId: myUserId
              });
            });
          }
        });

        // Set and broadcast state updates
        setShapes(newShapes);
        setStickies(newStickies);

        newShapes.forEach(s => broadcastDrawEvent({ action: 'add_shape', shape: s }));
        newStickies.forEach(st => broadcastDrawEvent({ action: 'add_sticky', sticky: st }));

        setShowAiModal(false);
      } else {
        alert('Invalid response format from AI. Please try again.');
      }
    } catch (e: any) {
      console.error('Roadmap generation failed:', e);
      alert(e.message || 'Error communicating with AI Assistant.');
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div 
      className="bg-[#050505] border border-white/10 rounded-none overflow-hidden h-[640px] flex flex-col relative" 
      id="shared-whiteboard-component"
      onMouseMove={handleGlobalMouseMove}
      onMouseUp={handleGlobalMouseUp}
    >
      
      {/* Top Controller Bar */}
      <div className="bg-black border-b border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-4 z-20 font-mono text-xs">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-neon-green/10 border border-neon-green/30 text-neon-green">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[8px] font-mono font-bold tracking-widest text-neon-green uppercase block">
              Real-time Shared Whiteboard Workspace
            </span>
            <h4 className="text-sm font-black text-white uppercase tracking-tight leading-none mt-1">
              {projectName} Project Roadmap
            </h4>
          </div>
        </div>

        {/* Quick layout blueprints */}
        <div className="flex items-center gap-1.5 bg-white/[0.02] border border-white/10 p-1">
          <span className="text-[8px] font-bold text-white/40 uppercase px-2">Roadmap Presets:</span>
          <button
            onClick={() => loadSprintTemplate('kanban')}
            className="py-1 px-2.5 bg-black border border-white/10 hover:border-neon-green text-white hover:text-neon-green text-[9px] uppercase font-bold tracking-wider rounded-none transition"
          >
            Kanban Board
          </button>
          <button
            onClick={() => loadSprintTemplate('gantt')}
            className="py-1 px-2.5 bg-black border border-white/10 hover:border-neon-green text-white hover:text-neon-green text-[9px] uppercase font-bold tracking-wider rounded-none transition"
          >
            Gantt Timeline
          </button>
          <button
            onClick={() => loadSprintTemplate('milestones')}
            className="py-1 px-2.5 bg-black border border-white/10 hover:border-neon-green text-white hover:text-neon-green text-[9px] uppercase font-bold tracking-wider rounded-none transition"
          >
            Milestone Orbit
          </button>
        </div>

        {/* Collaboration presence + actions */}
        <div className="flex items-center gap-3">
          
          {/* AI Roadmap generator trigger */}
          <button
            onClick={() => setShowAiModal(true)}
            className="py-1.5 px-3 bg-neon-green text-black hover:bg-emerald-400 text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 transition rounded-none"
          >
            <Sparkles className="w-3.5 h-3.5" /> AI Roadmap Assistant
          </button>

          {/* Export & Clears */}
          <button
            onClick={handleExportBoard}
            title="Download Canvas PNG"
            className="p-1.5 bg-[#111] hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition rounded-none"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={clearCanvas}
            title="Clear canvas"
            className="p-1.5 bg-[#111] hover:bg-rose-950/20 text-white/50 hover:text-rose-400 border border-white/10 hover:border-rose-900/40 transition rounded-none"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="py-1 px-2 border border-white/20 text-white/50 hover:text-white uppercase text-[10px] font-bold"
            >
              [CLOSE]
            </button>
          )}

        </div>
      </div>

      {/* Main workspace container: Toolbar (left) + Canvas Stage (center) */}
      <div className="flex-1 flex overflow-hidden relative" ref={containerRef}>
        
        {/* Floating active presence list */}
        <div className="absolute right-4 top-4 bg-black/85 backdrop-blur-md border border-white/10 p-2.5 flex items-center gap-2 z-10 font-mono text-[9px]">
          <Users className="w-3.5 h-3.5 text-neon-green animate-pulse" />
          <span className="text-white/40 uppercase font-bold tracking-wide">COLLABORATORS ONLINE ({activeUsers.length}):</span>
          <div className="flex -space-x-1.5 ml-1">
            {activeUsers.map((u, i) => (
              <div 
                key={u.userId}
                className="w-5 h-5 rounded-none border border-black flex items-center justify-center font-black text-[9px] uppercase tracking-tighter"
                style={{ 
                  backgroundColor: u.role === 'freelancer' ? '#ff00ea' : '#00ff94',
                  color: '#000',
                  zIndex: 10 - i
                }}
                title={`${u.userName} (${u.role})`}
              >
                {u.userName.slice(0, 2)}
              </div>
            ))}
          </div>
        </div>

        {/* Vertical Toolbar Panel (Left) */}
        <div className="bg-black border-r border-white/10 w-14 flex flex-col items-center py-4 justify-between gap-4 z-10 select-none">
          
          {/* Drawing Tool selectors */}
          <div className="flex flex-col gap-2">
            
            {/* Grab / Drag cursor tool */}
            <button
              onClick={() => setActiveTool('cursor')}
              className={`p-2.5 rounded-none border transition ${
                activeTool === 'cursor' ? 'bg-neon-green text-black border-neon-green' : 'bg-transparent text-white/50 border-white/5 hover:border-white/20 hover:text-white'
              }`}
              title="Select / Drag Stickies (Cursor Mode)"
            >
              <MousePointer className="w-4.5 h-4.5" />
            </button>

            {/* Brush Pen */}
            <button
              onClick={() => setActiveTool('pen')}
              className={`p-2.5 rounded-none border transition ${
                activeTool === 'pen' ? 'bg-neon-green text-black border-neon-green' : 'bg-transparent text-white/50 border-white/5 hover:border-white/20 hover:text-white'
              }`}
              title="Brushing / Freehand sketching"
            >
              <Palette className="w-4.5 h-4.5" />
            </button>

            {/* Rectangle shape */}
            <button
              onClick={() => setActiveTool('rect')}
              className={`p-2.5 rounded-none border transition ${
                activeTool === 'rect' ? 'bg-neon-green text-black border-neon-green' : 'bg-transparent text-white/50 border-white/5 hover:border-white/20 hover:text-white'
              }`}
              title="Draw solid boundaries / Phase block"
            >
              <Square className="w-4.5 h-4.5" />
            </button>

            {/* Circle shape */}
            <button
              onClick={() => setActiveTool('circle')}
              className={`p-2.5 rounded-none border transition ${
                activeTool === 'circle' ? 'bg-neon-green text-black border-neon-green' : 'bg-transparent text-white/50 border-white/5 hover:border-white/20 hover:text-white'
              }`}
              title="Draw circular checkpoints / Milestones"
            >
              <Circle className="w-4.5 h-4.5" />
            </button>

            {/* Straight line */}
            <button
              onClick={() => setActiveTool('line')}
              className={`p-2.5 rounded-none border transition ${
                activeTool === 'line' ? 'bg-neon-green text-black border-neon-green' : 'bg-transparent text-white/50 border-white/5 hover:border-white/20 hover:text-white'
              }`}
              title="Draw timeline connector lines"
            >
              <Minus className="w-4.5 h-4.5" />
            </button>

            {/* Sticky note card */}
            <button
              onClick={() => setActiveTool('sticky')}
              className={`p-2.5 rounded-none border transition ${
                activeTool === 'sticky' ? 'bg-neon-green text-black border-neon-green' : 'bg-transparent text-white/50 border-white/5 hover:border-white/20 hover:text-white'
              }`}
              title="Add a floating Sticky Note"
            >
              <NoteIcon className="w-4.5 h-4.5" />
            </button>

            {/* Text element */}
            <button
              onClick={() => setActiveTool('text')}
              className={`p-2.5 rounded-none border transition ${
                activeTool === 'text' ? 'bg-neon-green text-black border-neon-green' : 'bg-transparent text-white/50 border-white/5 hover:border-white/20 hover:text-white'
              }`}
              title="Type custom descriptions"
            >
              <FontIcon className="w-4.5 h-4.5" />
            </button>

            {/* Eraser */}
            <button
              onClick={() => setActiveTool('eraser')}
              className={`p-2.5 rounded-none border transition ${
                activeTool === 'eraser' ? 'bg-neon-green text-black border-neon-green' : 'bg-transparent text-white/50 border-white/5 hover:border-white/20 hover:text-white'
              }`}
              title="Erase sketch lines"
            >
              <Eraser className="w-4.5 h-4.5" />
            </button>

          </div>

          {/* Color Palettes Selection (Visible unless eraser is active) */}
          {activeTool !== 'eraser' && (
            <div className="flex flex-col gap-2 border-t border-white/10 pt-4 w-full items-center">
              
              {/* If sticky note mode, select note color */}
              {activeTool === 'sticky' ? (
                <>
                  <button 
                    onClick={() => setStickyColor('yellow')}
                    className={`w-4 h-4 rounded-full bg-amber-400 border transition ${stickyColor === 'yellow' ? 'scale-125 border-white' : 'border-transparent'}`}
                    title="Yellow Sticky"
                  />
                  <button 
                    onClick={() => setStickyColor('pink')}
                    className={`w-4 h-4 rounded-full bg-rose-400 border transition ${stickyColor === 'pink' ? 'scale-125 border-white' : 'border-transparent'}`}
                    title="Pink Sticky"
                  />
                  <button 
                    onClick={() => setStickyColor('cyan')}
                    className={`w-4 h-4 rounded-full bg-cyan-400 border transition ${stickyColor === 'cyan' ? 'scale-125 border-white' : 'border-transparent'}`}
                    title="Cyan Sticky"
                  />
                  <button 
                    onClick={() => setStickyColor('green')}
                    className={`w-4 h-4 rounded-full bg-emerald-400 border transition ${stickyColor === 'green' ? 'scale-125 border-white' : 'border-transparent'}`}
                    title="Green Sticky"
                  />
                </>
              ) : (
                <>
                  <button 
                    onClick={() => setActiveColor('#00FF94')}
                    className={`w-4 h-4 bg-neon-green border transition ${activeColor === '#00FF94' ? 'scale-125 border-white' : 'border-transparent'}`}
                    title="Neon Green"
                  />
                  <button 
                    onClick={() => setActiveColor('#FF00EA')}
                    className={`w-4 h-4 bg-fuchsia-500 border transition ${activeColor === '#FF00EA' ? 'scale-125 border-white' : 'border-transparent'}`}
                    title="Neon Pink"
                  />
                  <button 
                    onClick={() => setActiveColor('#00F0FF')}
                    className={`w-4 h-4 bg-cyan-400 border transition ${activeColor === '#00F0FF' ? 'scale-125 border-white' : 'border-transparent'}`}
                    title="Cyan"
                  />
                  <button 
                    onClick={() => setActiveColor('#FFB800')}
                    className={`w-4 h-4 bg-amber-400 border transition ${activeColor === '#FFB800' ? 'scale-125 border-white' : 'border-transparent'}`}
                    title="Amber"
                  />
                  <button 
                    onClick={() => setActiveColor('#FFFFFF')}
                    className={`w-4 h-4 bg-white border transition ${activeColor === '#FFFFFF' ? 'scale-125 border-white' : 'border-transparent'}`}
                    title="White"
                  />
                </>
              )}

              {/* Stroke sizes */}
              <div className="flex flex-col gap-1.5 mt-2 border-t border-white/10 pt-3">
                <button 
                  onClick={() => setActiveWidth(2)}
                  className={`w-5 text-[8px] font-black font-mono tracking-tight text-center ${activeWidth === 2 ? 'text-neon-green' : 'text-white/30'}`}
                >
                  S
                </button>
                <button 
                  onClick={() => setActiveWidth(4)}
                  className={`w-5 text-[8px] font-black font-mono tracking-tight text-center ${activeWidth === 4 ? 'text-neon-green' : 'text-white/30'}`}
                >
                  M
                </button>
                <button 
                  onClick={() => setActiveWidth(8)}
                  className={`w-5 text-[8px] font-black font-mono tracking-tight text-center ${activeWidth === 8 ? 'text-neon-green' : 'text-white/30'}`}
                >
                  L
                </button>
              </div>

            </div>
          )}

        </div>

        {/* Central Canvas Container Space */}
        <div className="flex-1 h-full overflow-auto bg-[#0a0a0a] relative select-none" id="canvas-stage">
          
          <canvas
            ref={canvasRef}
            width={1200}
            height={700}
            className={`block cursor-crosshair ${activeTool === 'cursor' ? 'cursor-default' : ''}`}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
          />

          {/* Floating Sticky Notes rendered on top of canvas */}
          {stickies.map((sticky) => {
            const isMySticky = sticky.senderId === myUserId;
            
            // Map sticky color codes
            let colorClasses = 'bg-amber-300 text-amber-950 border-amber-400';
            if (sticky.color === 'pink') colorClasses = 'bg-rose-300 text-rose-950 border-rose-400';
            if (sticky.color === 'cyan') colorClasses = 'bg-cyan-300 text-cyan-950 border-cyan-400';
            if (sticky.color === 'green') colorClasses = 'bg-emerald-300 text-emerald-950 border-emerald-400';

            return (
              <div
                key={sticky.id}
                style={{ 
                  left: sticky.x, 
                  top: sticky.y, 
                  position: 'absolute',
                  zIndex: draggingStickyId === sticky.id ? 40 : 30
                }}
                className={`w-[140px] h-[100px] border p-2.5 flex flex-col justify-between shadow-lg text-[10px] font-mono leading-tight group ${colorClasses} ${
                  activeTool === 'cursor' ? 'cursor-grab active:cursor-grabbing' : ''
                }`}
                onMouseDown={(e) => handleStickyMouseDown(sticky.id, e)}
              >
                <textarea
                  value={sticky.text}
                  onChange={(e) => handleStickyTextChange(sticky.id, e.target.value)}
                  className="bg-transparent border-none outline-none resize-none font-bold placeholder-black/40 text-black w-full h-[65px]"
                  placeholder="Task detail..."
                />
                
                <div className="flex justify-between items-center text-[7px] text-black/45 pt-1.5 border-t border-black/10">
                  <span className="font-bold">
                    {isMySticky ? 'MINE' : 'PEER'}
                  </span>
                  
                  <button
                    onClick={() => deleteSticky(sticky.id)}
                    className="opacity-0 group-hover:opacity-100 transition hover:text-red-700"
                    title="Delete Sticky Note"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* Render remote peer cursors floating on canvas */}
          {(Object.values(remoteCursors) as RemoteCursor[]).map((cursor) => (
            <div
              key={cursor.userId}
              style={{
                left: cursor.x,
                top: cursor.y,
                position: 'absolute',
                pointerEvents: 'none',
                zIndex: 50
              }}
              className="flex items-center gap-1.5 transition-all duration-75 ease-out"
            >
              {/* Custom Cursor Pointer Icon */}
              <div 
                className="w-3.5 h-3.5"
                style={{ color: cursor.color }}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full transform -rotate-90">
                  <path d="M4.5 3c-.3 0-.5.1-.6.3-.2.3-.2.6 0 .8l15 15c.1.2.4.3.6.3.3 0 .6-.2.6-.5V3.5c0-.3-.3-.5-.6-.5H4.5z" />
                </svg>
              </div>

              {/* Cursor owner tag label */}
              <div 
                className="font-mono text-[8px] font-black px-1.5 py-0.5 uppercase tracking-wider text-black flex items-center gap-1 shadow-md whitespace-nowrap"
                style={{ backgroundColor: cursor.color }}
              >
                <span>{cursor.userName}</span>
                <span className="text-[6px] opacity-70">({cursor.role})</span>
              </div>
            </div>
          ))}

          {/* Floating text input popup */}
          {textInputPopup && (
            <form
              onSubmit={handleSaveTextPopup}
              style={{ 
                left: textInputPopup.x, 
                top: textInputPopup.y,
                position: 'absolute',
                zIndex: 45
              }}
              className="bg-black border border-neon-green p-3 flex flex-col gap-2 w-64 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="text-[7px] font-mono text-neon-green font-bold tracking-widest uppercase block">
                Type text description:
              </span>
              <textarea
                value={textInputVal}
                onChange={(e) => setTextInputVal(e.target.value)}
                autoFocus
                rows={3}
                placeholder="Type roadmap description...\nPress enter to draw on board"
                className="bg-[#050505] border border-white/20 p-2 text-white font-mono text-[10px] outline-none focus:border-neon-green w-full resize-none"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSaveTextPopup(e as any);
                  }
                }}
              />
              <div className="flex justify-end gap-1.5 text-[9px] font-mono">
                <button
                  type="button"
                  onClick={() => setTextInputPopup(null)}
                  className="py-1 px-2 hover:bg-white/10 text-white/50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-1 px-2.5 bg-neon-green text-black font-bold uppercase tracking-wider"
                >
                  Draw Text
                </button>
              </div>
            </form>
          )}

        </div>

      </div>

      {/* AI Roadmap Prompt modal */}
      <AnimatePresence>
        {showAiModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-black border border-white/10 p-6 md:p-8 max-w-lg w-full space-y-5 font-mono text-xs text-white"
            >
              <div className="flex justify-between items-start border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-neon-green animate-pulse" />
                  <div>
                    <span className="text-[8px] font-mono text-neon-green bg-neon-green/10 border border-neon-green/30 px-2 py-0.5 uppercase tracking-wider font-bold">
                      COSMIC ROADMAP BLUEPRINT AI
                    </span>
                    <h4 className="text-sm font-black text-white uppercase tracking-tight mt-1.5">
                      Generate Interactive roadmap layouts
                    </h4>
                  </div>
                </div>
                <button 
                  onClick={() => setShowAiModal(false)}
                  className="text-white/40 hover:text-rose-500 font-bold"
                >
                  [CLOSE]
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-[11px] text-white/50 leading-relaxed">
                  Enter your core technology stack or delivery objectives. The AI will contact Gemini 3.5-flash and design custom roadmap phases with exact coordinate points, dragging tasks onto sticky templates instantly.
                </p>

                <form onSubmit={handleGenerateAiRoadmap} className="space-y-4">
                  <div>
                    <label className="block text-[9px] text-white/40 uppercase tracking-widest font-bold mb-1.5">
                      Roadmap Focus & Integration constraints
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      placeholder="e.g. Develop an end-to-end multi-agent retrieval system with LangGraph and Qdrant..."
                      className="w-full bg-[#050505] border border-white/20 p-3 text-white focus:border-neon-green outline-none"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-3">
                    <button
                      type="button"
                      disabled={isAiLoading}
                      onClick={() => setShowAiModal(false)}
                      className="py-2.5 px-4 bg-transparent border border-white/10 hover:border-white/20 text-white font-bold text-[10px] uppercase tracking-widest transition"
                    >
                      Go Back
                    </button>
                    <button
                      type="submit"
                      disabled={isAiLoading}
                      className="py-2.5 px-5 bg-neon-green hover:bg-emerald-400 text-black font-black text-[10px] uppercase tracking-widest transition flex items-center gap-2"
                    >
                      {isAiLoading ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Structuring timeline...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" /> Initialize AI Roadmap
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer Informative Bar */}
      <div className="bg-black/85 px-4 py-2 border-t border-white/10 text-[9px] font-mono text-white/45 flex justify-between items-center select-none">
        <span className="flex items-center gap-1">
          <Info className="w-3 h-3 text-neon-green" /> Tip: Select "Cursor mode" (top tool) to click and drag sticky notes around.
        </span>
        <span className="text-neon-green animate-pulse">
          ● WebSocket Tunnel Active (Port 3000)
        </span>
      </div>

    </div>
  );
}
