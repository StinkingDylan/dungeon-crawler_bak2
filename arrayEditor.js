/**
 * 3D Array Editor
 * Manages 20 levels of 50x50 grids with interactive cell editing
 */

class ArrayEditor {
    constructor(levels = 30, gridSize = 50) {
        this.levels = levels;
        this.gridSize = gridSize;
        this.currentLevel = 0; // 0-indexed (0-19)
        this.array = this.initialize3DArray();
        this.selectedCell = null;
        this.gridElement = document.getElementById('grid');
        this.valueInput = document.getElementById('cellValue');
        this.exportTextarea = document.getElementById('exportData');
        this.levelDisplay = document.getElementById('currentLevel');
        this.upBtn = document.getElementById('upBtn');
        this.downBtn = document.getElementById('downBtn');
        
        this.initializeGrid();
        this.attachEventListeners();
        this.updateLevelDisplay();
        this.updateNavigationButtons();
    }

    /**
     * Initialize the 3D array with empty values
     */
    initialize3DArray() {
        const array = [];
        for (let level = 0; level < this.levels; level++) {
            array[level] = [];
            for (let i = 0; i < this.gridSize; i++) {
                array[level][i] = [];
                for (let j = 0; j < this.gridSize; j++) {
                    array[level][i][j] = '';
                }
            }
        }
        return array;
    }

    /**
     * Create the visual grid for the current level
     */
    initializeGrid() {
        this.gridElement.innerHTML = '';
        
        const currentLevelData = this.array[this.currentLevel];
        
        for (let row = 0; row < this.gridSize; row++) {
            const rowDiv = document.createElement('div');
            rowDiv.className = 'grid-row';
            
            for (let col = 0; col < this.gridSize; col++) {
                const cell = document.createElement('div');
                cell.className = 'grid-cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                cell.title = `Level ${this.currentLevel + 1}, Cell [${row}][${col}]`;
                
                // Set initial value if exists
                const value = currentLevelData[row][col];
                if (value) {
                    cell.textContent = value;
                    cell.classList.add('has-value');
                    this.applyCellStyling(cell, value);
                }
                
                // Add click event to each cell
                cell.addEventListener('click', () => this.handleCellClick(row, col));
                
                rowDiv.appendChild(cell);
            }
            
            this.gridElement.appendChild(rowDiv);
        }
    }

    /**
     * Apply styling based on cell value
     */
    applyCellStyling(cell, value) {
        cell.classList.remove('wall', 'wall-nb', 'stair');
        if (value >= 'A0') {
            cell.classList.add('wall');
        } else if (value >= '30') {
            cell.classList.add('wall-nb');
        } else if (value >= '20') {
            cell.classList.add('stair');
        }
    }

    /**
     * Handle cell click events
     */
    handleCellClick(row, col) {
        // If there's a previously selected cell, deselect it
        if (this.selectedCell) {
            const prevCell = this.getCellElement(this.selectedCell.row, this.selectedCell.col);
            if (prevCell) {
                prevCell.classList.remove('selected');
            }
        }

        // Select the new cell
        this.selectedCell = { row, col };
        const cell = this.getCellElement(row, col);
        if (cell) {
            cell.classList.add('selected');
        }

        // Update the cell with the current input value
        this.array[this.currentLevel][row][col] = this.valueInput.value;
        this.setCellValue(row, col, this.valueInput.value);
    }

    /**
     * Get a cell element by coordinates
     */
    getCellElement(row, col) {
        return this.gridElement.querySelector(
            `.grid-cell[data-row="${row}"][data-col="${col}"]`
        );
    }

    /**
     * Set the value of a cell in the current level
     */
    setCellValue(row, col, value) {
        this.array[this.currentLevel][row][col] = value;
        const cell = this.getCellElement(row, col);
        
        if (cell) {
            cell.textContent = value;
            cell.title = `Level ${this.currentLevel + 1}, Cell [${row}][${col}]: ${value}`;
            
            // Add visual indicator for cells with values
            if (value.trim() !== '') {
                cell.classList.add('has-value');
                this.applyCellStyling(cell, value);
            } else {
                cell.classList.remove('has-value', 'wall', 'wall-nb', 'stair');
            }
        }
    }

    /**
     * Set the currently selected cell with the input value
     */
    setSelectedCell() {
        if (!this.selectedCell) {
            alert('Please select a cell first');
            return;
        }

        const value = this.valueInput.value;
        this.setCellValue(this.selectedCell.row, this.selectedCell.col, value);
        
        // Deselect the cell
        const cell = this.getCellElement(this.selectedCell.row, this.selectedCell.col);
        if (cell) {
            cell.classList.remove('selected');
        }
        this.selectedCell = null;
    }

    /**
     * Clear the selected cell
     */
    clearSelected() {
        if (!this.selectedCell) {
            alert('Please select a cell first');
            return;
        }

        this.setCellValue(this.selectedCell.row, this.selectedCell.col, '');
        
        const cell = this.getCellElement(this.selectedCell.row, this.selectedCell.col);
        if (cell) {
            cell.classList.remove('selected');
        }
        
        this.selectedCell = null;
    }

    /**
     * Clear the current level
     */
    clearCurrentLevel() {
        if (!confirm(`Are you sure you want to clear Level ${this.currentLevel + 1}?`)) {
            return;
        }

        // Clear the current level data
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                this.array[this.currentLevel][i][j] = '';
            }
        }
        
        // Refresh the grid display
        this.initializeGrid();
        this.selectedCell = null;
    }

    /**
     * Clear all levels
     */
    clearAll() {
        if (!confirm('Are you sure you want to clear ALL 20 levels?')) {
            return;
        }

        this.array = this.initialize3DArray();
        this.initializeGrid();
        this.selectedCell = null;
        this.valueInput.value = '';
        this.exportTextarea.value = '';
    }

    /**
     * Navigate to the level above (higher level number)
     */
    navigateUp() {
        if (this.currentLevel < this.levels - 1) {
            this.currentLevel++;
            this.initializeGrid();
            this.updateLevelDisplay();
            this.updateNavigationButtons();
            this.selectedCell = null;
        }
    }

    /**
     * Navigate to the level below (lower level number)
     */
    navigateDown() {
        if (this.currentLevel > 0) {
            this.currentLevel--;
            this.initializeGrid();
            this.updateLevelDisplay();
            this.updateNavigationButtons();
            this.selectedCell = null;
        }
    }

    /**
     * Update the level display
     */
    updateLevelDisplay() {
        this.levelDisplay.textContent = this.currentLevel + 1;
    }

    /**
     * Update navigation button states
     */
    updateNavigationButtons() {
        this.upBtn.disabled = this.currentLevel >= this.levels - 1;
        this.downBtn.disabled = this.currentLevel <= 0;
    }

    /**
     * Export the 3D array as JSON
     */
    exportArray() {
        const exportData = {
            levels: this.levels,
            gridSize: this.gridSize,
            data: this.array
        };

        const json = JSON.stringify(exportData, null, 2);
        this.exportTextarea.value = json;
        
        // Create downloadable file
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'dungeon-data.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        // Count non-empty cells across all levels
        let totalCells = 0;
        for (let level = 0; level < this.levels; level++) {
            for (let i = 0; i < this.gridSize; i++) {
                for (let j = 0; j < this.gridSize; j++) {
                    if (this.array[level][i][j].trim() !== '') {
                        totalCells++;
                    }
                }
            }
        }
        
        console.log('3D Array exported:', exportData);
        console.log(`Total non-empty cells: ${totalCells} out of ${this.levels * this.gridSize * this.gridSize}`);
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        this.valueInput.addEventListener('keypress', (e) => {
            // Allow Enter key to set the selected cell
            if (e.key === 'Enter' && this.selectedCell) {
                this.setSelectedCell();
            }
            if (this.valueInput.value.length == 2) {
                this.valueInput.value = '';
            }
        });

        this.valueInput.addEventListener('keyup', (e) => {
            this.valueInput.value = this.valueInput.value.toUpperCase();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Escape key to deselect
            if (e.key === 'Escape' && this.selectedCell) {
                const cell = this.getCellElement(this.selectedCell.row, this.selectedCell.col);
                if (cell) {
                    cell.classList.remove('selected');
                }
                this.selectedCell = null;
                this.valueInput.value = '';
            }
            
            // Arrow keys for level navigation (only when not typing in input)
            if (document.activeElement !== this.valueInput) {
                if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    this.navigateUp();
                } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    this.navigateDown();
                }
            }
        });
    }

    /**
     * Get the current 3D array
     */
    getArray() {
        return this.array;
    }

    /**
     * Get the current level array
     */
    getCurrentLevelArray() {
        return this.array[this.currentLevel];
    }

    /**
     * Import 3D array data
     */
    importArray(data) {
        if (data.data && Array.isArray(data.data)) {
            if (data.data.length === this.levels &&
                data.data.every(level => 
                    Array.isArray(level) && 
                    level.length === this.gridSize &&
                    level.every(row => Array.isArray(row) && row.length === this.gridSize)
                )) {
                this.array = data.data;
                this.currentLevel = 0; // Reset to first level
                this.initializeGrid();
                this.updateLevelDisplay();
                this.updateNavigationButtons();
                this.selectedCell = null;
                this.valueInput.value = '';
                return true;
            }
        }
        return false;
    }

    /**
     * Import from a JSON file
     */
    importFromFile(event) {
        const file = event.target.files[0];
        if (!file) {
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                // Validate the imported data
                if (!data.data || !Array.isArray(data.data)) {
                    alert('Invalid JSON format: Missing "data" array');
                    return;
                }

                if (data.levels !== this.levels) {
                    alert(`Warning: File contains ${data.levels} levels, but editor expects ${this.levels} levels. Import may fail.`);
                }

                if (data.gridSize !== this.gridSize) {
                    alert(`Warning: File contains ${data.gridSize}×${data.gridSize} grids, but editor expects ${this.gridSize}×${this.gridSize} grids. Import may fail.`);
                }

                // Attempt to import
                const success = this.importArray(data);
                
                if (success) {
                    // Count non-empty cells
                    let totalCells = 0;
                    for (let level = 0; level < this.levels; level++) {
                        for (let i = 0; i < this.gridSize; i++) {
                            for (let j = 0; j < this.gridSize; j++) {
                                if (this.array[level][i][j].trim() !== '') {
                                    totalCells++;
                                }
                            }
                        }
                    }
                    
                    alert(`Successfully imported ${file.name}\nTotal non-empty cells: ${totalCells}`);
                    console.log('Array imported successfully from:', file.name);
                    console.log(`Total non-empty cells: ${totalCells}`);
                } else {
                    alert('Failed to import: Data structure does not match expected format');
                }
            } catch (error) {
                alert(`Error parsing JSON file: ${error.message}`);
                console.error('Import error:', error);
            }
        };

        reader.onerror = () => {
            alert('Error reading file');
        };

        reader.readAsText(file);
        
        // Reset the file input so the same file can be imported again if needed
        event.target.value = '';
    }
}

// Initialize the array editor when the page loads
let arrayEditor;

window.addEventListener('DOMContentLoaded', () => {
    arrayEditor = new ArrayEditor(30, 50);
    console.log('3D Array Editor initialized');
    console.log('30 levels × 50×50 grid');
    console.log('Access the array editor instance via: arrayEditor');
    console.log('Get current 3D array: arrayEditor.getArray()');
    console.log('Get current level array: arrayEditor.getCurrentLevelArray()');
    console.log('Import array: arrayEditor.importArray(data)');
});