// Year in Colors - Main Application Script

class YearInColors {
    constructor() {
        this.currentYear = new Date().getFullYear();
        this.today = new Date();
        this.today.setHours(0, 0, 0, 0);
        this.selectedDate = null;
        this.data = this.loadData();
        this.lastActiveDate = this.getLastActiveDate();
        
        this.colorMap = {
            pink: { emoji: '🌸', label: 'Good / Happy', color: 'pink' },
            orange: { emoji: '🍊', label: 'Not-so-good', color: 'orange' },
            purple: { emoji: '💜', label: 'Productive', color: 'purple' },
            green: { emoji: '🌿', label: 'Travel / Outdoor', color: 'green' },
            blue: { emoji: '💙', label: 'Social / Connected', color: 'blue' },
            beige: { emoji: '🌙', label: 'Rest / Self-care', color: 'beige' },
            red: { emoji: '🍒', label: 'Missed day', color: 'red' }
        };
        
        this.init();
    }
    
    init() {
        this.autoFillMissedDays();
        this.updateLastActiveDate();
        this.renderCalendar();
        this.updateProgress();
        this.setupEventListeners();
        this.initTodayNote();
        this.setupNavigation();
    }
    
    getLastActiveDate() {
        const saved = localStorage.getItem('lastActiveDate');
        if (saved) {
            const date = new Date(saved);
            date.setHours(0, 0, 0, 0);
            return date;
        }
        return null;
    }
    
    updateLastActiveDate() {
        localStorage.setItem('lastActiveDate', this.today.toISOString());
    }
    
    autoFillMissedDays() {
        // Only proceed if we have a last active date
        if (!this.lastActiveDate) {
            return;
        }
        
        // Compare last active date with today
        const startDate = new Date(this.lastActiveDate);
        startDate.setDate(startDate.getDate() + 1); // Start from the day after last active
        startDate.setHours(0, 0, 0, 0);
        
        const endDate = new Date(this.today);
        endDate.setHours(0, 0, 0, 0);
        
        // Fill all days between last active date and today (exclusive) with cherry red
        const currentDate = new Date(startDate);
        while (currentDate < endDate) {
            const key = this.getDayKey(currentDate);
            const existingData = this.data[key];
            
            // Only mark as missed if user didn't visit and didn't add color or note
            const hasColor = existingData && existingData.color && existingData.color !== 'red';
            const hasNote = existingData && existingData.reflection && existingData.reflection.trim();
            
            // If no color and no note, mark as missed with cherry red and specific note
            if (!hasColor && !hasNote) {
                this.data[key] = { 
                    color: 'red', 
                    reflection: 'This day existed. I just didn\'t show up for it.' 
                };
            }
            
            currentDate.setDate(currentDate.getDate() + 1);
        }
        
        this.saveData();
    }
    
    setupNavigation() {
        document.getElementById('navCalendar').addEventListener('click', (e) => {
            e.preventDefault();
            this.showCalendarPage();
        });
        
        document.getElementById('navNotes').addEventListener('click', (e) => {
            e.preventDefault();
            this.showNotesPage();
        });
        
        // Set initial active state
        this.showCalendarPage();
    }
    
    showCalendarPage() {
        document.getElementById('mainPage').classList.remove('hidden');
        document.getElementById('notesPage').classList.remove('active');
        document.getElementById('navCalendar').classList.add('active');
        document.getElementById('navNotes').classList.remove('active');
    }
    
    showNotesPage() {
        document.getElementById('mainPage').classList.add('hidden');
        document.getElementById('notesPage').classList.add('active');
        document.getElementById('navCalendar').classList.remove('active');
        document.getElementById('navNotes').classList.add('active');
        this.renderNotesPage();
    }
    
    renderNotesPage() {
        const notesList = document.getElementById('notesList');
        notesList.innerHTML = '';
        
        // Get all dates with notes
        const datesWithNotes = [];
        for (const key in this.data) {
            const dayData = this.data[key];
            if (dayData && dayData.reflection && dayData.reflection.trim()) {
                const [year, month, day] = key.split('-').map(Number);
                const date = new Date(year, month - 1, day);
                datesWithNotes.push({ date, data: dayData, key });
            }
        }
        
        // Sort by date (newest first)
        datesWithNotes.sort((a, b) => b.date - a.date);
        
        if (datesWithNotes.length === 0) {
            notesList.innerHTML = '<div class="no-notes">No notes yet. Start tracking your days!</div>';
            return;
        }
        
        datesWithNotes.forEach(({ date, data }) => {
            const noteItem = document.createElement('div');
            noteItem.className = 'note-item';
            
            const dateString = date.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            });
            
            const colorIndicator = data.color && data.color !== 'red' 
                ? `<div class="note-color-indicator ${data.color}"></div>` 
                : '';
            
            noteItem.innerHTML = `
                <div class="note-date">
                    ${colorIndicator}
                    ${dateString}
                </div>
                <div class="note-text">${data.reflection}</div>
            `;
            
            notesList.appendChild(noteItem);
        });
    }
    
    loadData() {
        const saved = localStorage.getItem('yearInColors');
        return saved ? JSON.parse(saved) : {};
    }
    
    saveData() {
        localStorage.setItem('yearInColors', JSON.stringify(this.data));
    }
    
    getDayKey(date) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }
    
    getDayData(date) {
        const key = this.getDayKey(date);
        return this.data[key] || { color: null, reflection: '' };
    }
    
    setDayData(date, color, reflection = '') {
        const key = this.getDayKey(date);
        if (color === 'none' || color === null) {
            delete this.data[key];
        } else {
            this.data[key] = { color, reflection };
        }
        this.saveData();
    }
    
    setupEventListeners() {
        // Modal close
        document.getElementById('modalClose').addEventListener('click', () => {
            this.closeModal();
        });
        
        // Close modal on outside click
        document.getElementById('colorModal').addEventListener('click', (e) => {
            if (e.target.id === 'colorModal') {
                this.closeModal();
            }
        });
        
        // Color picker options
        document.querySelectorAll('.color-option').forEach(option => {
            option.addEventListener('click', () => {
                const color = option.dataset.color;
                this.selectColor(color);
            });
        });
        
        // Reflection input
        const reflectionText = document.getElementById('reflectionText');
        reflectionText.addEventListener('input', (e) => {
            const count = e.target.value.length;
            document.getElementById('charCount').textContent = count;
            
            // Save reflection as user types (only for today)
            if (this.selectedDate && this.isToday(this.selectedDate)) {
                const currentData = this.getDayData(this.selectedDate);
                this.setDayData(this.selectedDate, currentData.color, e.target.value);
            }
        });
        
        // View day details button
        document.getElementById('viewDayBtn').addEventListener('click', () => {
            if (this.selectedDate) {
                this.showDayDetail(this.selectedDate);
            }
        });
        
        // Back button
        document.getElementById('backBtn').addEventListener('click', () => {
            this.hideDayDetail();
        });
        
        // Save reflection on blur
        reflectionText.addEventListener('blur', () => {
            if (this.selectedDate && this.isToday(this.selectedDate)) {
                const currentData = this.getDayData(this.selectedDate);
                this.setDayData(this.selectedDate, currentData.color, reflectionText.value.trim());
                this.renderCalendar();
            }
        });
        
        // Today's note input
        const todayNoteInput = document.getElementById('todayNoteInput');
        todayNoteInput.addEventListener('input', (e) => {
            const count = e.target.value.length;
            document.getElementById('todayCharCount').textContent = count;
        });
        
        // Save today's note button
        document.getElementById('saveTodayNote').addEventListener('click', () => {
            this.saveTodayNote();
        });
    }
    
    initTodayNote() {
        const today = new Date();
        const todayDateDisplay = document.getElementById('todayDateDisplay');
        const dateString = today.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        todayDateDisplay.textContent = dateString;
        
        // Load today's note
        const todayData = this.getDayData(today);
        const todayNoteInput = document.getElementById('todayNoteInput');
        todayNoteInput.value = todayData.reflection || '';
        document.getElementById('todayCharCount').textContent = todayNoteInput.value.length;
    }
    
    saveTodayNote() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayNoteInput = document.getElementById('todayNoteInput');
        const note = todayNoteInput.value.trim();
        
        // Get current color (if any) or keep existing
        const currentData = this.getDayData(today);
        let color = currentData.color || null;
        
        // Don't allow red color to be set manually
        if (color === 'red') {
            color = null;
        }
        
        if (note) {
            // If there's a note but no color, we can optionally auto-assign or keep it null
            this.setDayData(today, color, note);
        } else {
            // If note is empty, remove it but keep color if exists
            if (color) {
                this.setDayData(today, color, '');
            } else {
                // If no color and no note, remove the entry
                const key = this.getDayKey(today);
                delete this.data[key];
                this.saveData();
            }
        }
        
        this.renderCalendar();
        this.updateProgress();
        
        // Show success feedback
        const btn = document.getElementById('saveTodayNote');
        const originalText = btn.textContent;
        btn.textContent = '✓ Saved!';
        btn.style.background = 'linear-gradient(135deg, #b8e8b8, #a8c5ff)';
        setTimeout(() => {
            btn.textContent = originalText;
            btn.style.background = '';
        }, 1500);
    }
    
    renderCalendar() {
        const container = document.getElementById('calendarGrid');
        container.innerHTML = '';
        
        for (let month = 0; month < 12; month++) {
            const monthContainer = document.createElement('div');
            monthContainer.className = 'month-container';
            
            const monthHeader = document.createElement('div');
            monthHeader.className = 'month-header';
            const monthName = new Date(this.currentYear, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            monthHeader.textContent = monthName;
            monthContainer.appendChild(monthHeader);
            
            // Weekday headers
            const weekdays = document.createElement('div');
            weekdays.className = 'weekdays';
            const weekdayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
            weekdayNames.forEach(day => {
                const weekday = document.createElement('div');
                weekday.className = 'weekday';
                weekday.textContent = day;
                weekdays.appendChild(weekday);
            });
            monthContainer.appendChild(weekdays);
            
            // Days grid
            const daysGrid = document.createElement('div');
            daysGrid.className = 'days-grid';
            
            const firstDay = new Date(this.currentYear, month, 1);
            firstDay.setHours(0, 0, 0, 0);
            const lastDay = new Date(this.currentYear, month + 1, 0);
            lastDay.setHours(0, 0, 0, 0);
            const daysInMonth = lastDay.getDate();
            
            // Get first Monday (or adjust to show week starting Monday)
            // Using proper date calculation
            const startDate = new Date(firstDay);
            const dayOfWeek = startDate.getDay(); // 0 = Sunday, 1 = Monday, etc.
            const daysToSubtract = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Convert to Monday = 0
            startDate.setDate(startDate.getDate() - daysToSubtract);
            startDate.setHours(0, 0, 0, 0);
            
            // Generate 42 days (6 weeks)
            for (let i = 0; i < 42; i++) {
                const currentDate = new Date(startDate);
                currentDate.setDate(startDate.getDate() + i);
                currentDate.setHours(0, 0, 0, 0);
                
                const dayCell = document.createElement('div');
                dayCell.className = 'day-cell';
                
                // Check if this date is in the current month
                if (currentDate.getMonth() !== month) {
                    dayCell.classList.add('empty');
                } else {
                    const dayNumber = currentDate.getDate();
                    dayCell.textContent = dayNumber;
                    
                    // Check if today
                    if (this.isToday(currentDate)) {
                        dayCell.classList.add('today');
                    }
                    
                    // Check if past date
                    if (this.isPast(currentDate)) {
                        dayCell.classList.add('past');
                    }
                    
                    // Check if future date
                    if (this.isFuture(currentDate)) {
                        dayCell.classList.add('future');
                    }
                    
                    // Get day data
                    const dayData = this.getDayData(currentDate);
                    if (dayData.color) {
                        dayCell.classList.add(dayData.color);
                    }
                    
                    if (dayData.reflection) {
                        dayCell.classList.add('has-reflection');
                    }
                    
                    // Add tooltip
                    const tooltip = document.createElement('div');
                    tooltip.className = 'day-tooltip';
                    if (this.isFuture(currentDate)) {
                        tooltip.textContent = 'Future date - not available yet';
                    } else if (this.isMissedDay(currentDate)) {
                        tooltip.textContent = '🍒 Missed day - This day existed. I just didn\'t show up for it.';
                    } else if (dayData.color) {
                        const colorInfo = this.colorMap[dayData.color];
                        tooltip.textContent = `${colorInfo.emoji} ${colorInfo.label}`;
                        if (dayData.reflection) {
                            tooltip.textContent += ` - ${dayData.reflection}`;
                        }
                    } else if (this.isPast(currentDate)) {
                        tooltip.textContent = 'Past date - cannot edit';
                    } else {
                        tooltip.textContent = 'Click to add color';
                    }
                    dayCell.appendChild(tooltip);
                    
                    // Click handler
                    if (this.isToday(currentDate)) {
                        // Today can be edited (even if it's red, user can change it)
                        dayCell.addEventListener('click', () => {
                            this.openModal(currentDate);
                        });
                    } else if (!this.isFuture(currentDate)) {
                        // Past dates (including red ones) can be viewed but not edited
                        dayCell.addEventListener('click', () => {
                            this.showDayDetail(currentDate);
                        });
                    }
                }
                
                daysGrid.appendChild(dayCell);
            }
            
            monthContainer.appendChild(daysGrid);
            container.appendChild(monthContainer);
        }
    }
    
    isToday(date) {
        const compareDate = new Date(date);
        compareDate.setHours(0, 0, 0, 0);
        return compareDate.getTime() === this.today.getTime();
    }
    
    isPast(date) {
        const compareDate = new Date(date);
        compareDate.setHours(0, 0, 0, 0);
        return compareDate < this.today;
    }
    
    isFuture(date) {
        const compareDate = new Date(date);
        compareDate.setHours(0, 0, 0, 0);
        return compareDate > this.today;
    }
    
    isMissedDay(date) {
        const dayData = this.getDayData(date);
        return dayData.color === 'red';
    }
    
    openModal(date) {
        // Only allow editing today
        if (!this.isToday(date)) {
            if (this.isPast(date)) {
                this.showDayDetail(date);
            }
            return;
        }
        
        this.selectedDate = date;
        const modal = document.getElementById('colorModal');
        const modalDate = document.getElementById('modalDate');
        const reflectionText = document.getElementById('reflectionText');
        
        const dateString = date.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        modalDate.textContent = dateString;
        
        const dayData = this.getDayData(date);
        reflectionText.value = dayData.reflection || '';
        document.getElementById('charCount').textContent = reflectionText.value.length;
        
        // Highlight selected color
        document.querySelectorAll('.color-option').forEach(option => {
            option.style.borderColor = '';
            if (option.dataset.color === dayData.color) {
                option.style.borderColor = 'var(--text-primary)';
            }
        });
        
        modal.classList.add('active');
    }
    
    closeModal() {
        // Save reflection if date is selected
        if (this.selectedDate) {
            const reflectionText = document.getElementById('reflectionText');
            const dayData = this.getDayData(this.selectedDate);
            this.setDayData(this.selectedDate, dayData.color, reflectionText.value.trim());
            this.renderCalendar();
        }
        
        const modal = document.getElementById('colorModal');
        modal.classList.remove('active');
        this.selectedDate = null;
    }
    
    selectColor(color) {
        if (!this.selectedDate) return;
        
        // Only allow editing today
        if (!this.isToday(this.selectedDate)) {
            alert('You can only add colors and notes for today!');
            return;
        }
        
        // Prevent setting red color manually (it's only for auto-fill)
        if (color === 'red') {
            return;
        }
        
        const reflectionText = document.getElementById('reflectionText');
        const reflection = reflectionText.value.trim();
        
        this.setDayData(this.selectedDate, color, reflection);
        this.renderCalendar();
        this.updateProgress();
        this.closeModal();
    }
    
    showDayDetail(date) {
        const dayDetailPage = document.getElementById('dayDetailPage');
        const dayDetailDate = document.getElementById('dayDetailDate');
        const dayDetailNote = document.getElementById('dayDetailNote');
        const dayDetailColor = document.getElementById('dayDetailColor');
        
        const dateString = date.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        dayDetailDate.textContent = dateString;
        
        const dayData = this.getDayData(date);
        dayDetailNote.textContent = dayData.reflection || 'No note written for this day.';
        
        // Set color display
        if (dayData.color && this.colorMap[dayData.color]) {
            dayDetailColor.className = 'day-detail-color';
            dayDetailColor.classList.add(dayData.color);
            dayDetailColor.style.display = 'inline-block';
        } else {
            dayDetailColor.style.display = 'none';
        }
        
        dayDetailPage.classList.add('active');
        this.closeModal();
    }
    
    hideDayDetail() {
        const dayDetailPage = document.getElementById('dayDetailPage');
        dayDetailPage.classList.remove('active');
    }
    
    updateProgress() {
        const yearStart = new Date(this.currentYear, 0, 1);
        yearStart.setHours(0, 0, 0, 0);
        const yearEnd = new Date(this.currentYear, 11, 31);
        yearEnd.setHours(0, 0, 0, 0);
        
        // Calculate total days in year (handles leap years correctly)
        const totalDays = Math.ceil((yearEnd - yearStart) / (1000 * 60 * 60 * 24)) + 1;
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const daysElapsed = Math.ceil((today - yearStart) / (1000 * 60 * 60 * 24)) + 1;
        const daysRemaining = Math.max(0, totalDays - daysElapsed);
        const percentage = Math.min(100, Math.round((daysElapsed / totalDays) * 100));
        
        // Count colored days (excluding red/auto-filled days)
        let coloredDays = 0;
        for (let i = 0; i < daysElapsed; i++) {
            const date = new Date(yearStart);
            date.setDate(date.getDate() + i);
            date.setHours(0, 0, 0, 0);
            const dayData = this.getDayData(date);
            if (dayData.color && dayData.color !== 'red') {
                coloredDays++;
            }
        }
        
        document.getElementById('daysCompleted').textContent = coloredDays;
        document.getElementById('daysRemaining').textContent = daysRemaining;
        document.getElementById('yearProgress').textContent = `${percentage}%`;
        
        const progressBar = document.getElementById('progressBar');
        progressBar.style.width = `${percentage}%`;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new YearInColors();
});

