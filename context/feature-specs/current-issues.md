Review the editor canvas implementation and fix the visual issues. Dragging and dropping items works, but the items being dropped don't look like the shapes being dropped in. Check `/context/screenshots/diamondnotdiamond.png` for the current broken state.

Read the current canvas component code in `components/editor`

Issues to look for and document:

CANVAS VISUAL ISSUES:
Canvas nodes from the node panel are dragging the wrong shape onto the canvas. Investigate and fix the full drag-and-drop pipeline:
  - Confirm that draggable nodes in the node panel have the correct shape 
  - Confirm that the canvas has the correct shape 
  - Ensure the drop handler reads the node type from dataTransfer, calculates the correct canvas coordinates accounting for pan offset and zoom scale, and creates a new node at the dropped position
  - Check that no parent element is intercepting or blocking the drag events before they reach the canvas

After documenting all issues, fix all of the above so that:

1. When we select a square, we are able to drag a node and drop a square onto the canvas
2. When we select a diamond, we are able to drag a node and drop a diamond onto the canvas
3. When we select a circle, we are able to drag a node and drop a circle onto the canvas
4. When we select a pill, we are able to drag a node and drop a pill onto the canvas
5. When we select a cylinder, we are able to drag a node and drop a cylinder onto the canvas
6. When we select a hexagon, we are able to drag a node and drop a hexagon onto the canvas