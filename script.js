document.addEventListener('DOMContentLoaded', function () {
    // Theme switching logic
    const themeSwitcher = document.getElementById('themeSwitcher');
    const themeIconSun = document.getElementById('themeIconSun');
    const themeIconMoon = document.getElementById('themeIconMoon');
    const body = document.body;

    /**
     * Applies the selected theme to the body and updates the theme icons.
     * @param {string} theme - The theme to apply ('dark' or 'light').
     */
    const applyTheme = (theme) => {
        if (theme === 'dark') {
            body.classList.add('dark-mode');
            themeIconSun.style.display = 'none';
            themeIconMoon.style.display = 'inline-block';
        } else {
            body.classList.remove('dark-mode');
            themeIconSun.style.display = 'inline-block';
            themeIconMoon.style.display = 'none';
        }
    };

    // Set initial theme based on local storage or system preference
    const preferredTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    applyTheme(preferredTheme);

    // Toggle theme on button click
    themeSwitcher.addEventListener('click', () => {
        const newTheme = body.classList.contains('dark-mode') ? 'light' : 'dark';
        applyTheme(newTheme);
        localStorage.setItem('theme', newTheme);
    });

    // Pagination logic
    const pages = document.querySelectorAll('.page');
    const prevPageBtn = document.getElementById('prevPage');
    const nextPageBtn = document.getElementById('nextPage');
    const paginationInfo = document.getElementById('paginationInfo');
    let currentPageIndex = 0;
    const totalPages = pages.length;

    /**
     * Displays the specified page and updates navigation button states.
     * @param {number} index - The index of the page to display (0-based).
     */
    function showPage(index) {
        pages.forEach((page, i) => {
            page.classList.toggle('active', i === index);
            page.style.display = i === index ? 'block' : 'none';
        });
        currentPageIndex = index;
        prevPageBtn.disabled = index === 0;
        nextPageBtn.disabled = index === totalPages - 1;
        if (paginationInfo) paginationInfo.textContent = `Página ${index + 1} de ${totalPages}`;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Event listeners for page navigation buttons
    if (prevPageBtn) prevPageBtn.addEventListener('click', () => {
        if (currentPageIndex > 0) showPage(currentPageIndex - 1);
    });
    if (nextPageBtn) nextPageBtn.addEventListener('click', () => {
        if (currentPageIndex < totalPages - 1) showPage(currentPageIndex + 1);
    });

    // Show the first page on load
    if (pages.length > 0) showPage(0);

    // Mejoras para dispositivos táctiles
    let touchStartX = 0;
    let touchStartY = 0;
    let touchEndX = 0;
    let touchEndY = 0;

    // Navegación por gestos de deslizamiento
    document.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    });

    document.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        touchEndY = e.changedTouches[0].screenY;
        handleSwipeGesture();
    });

    function handleSwipeGesture() {
        const swipeThreshold = 80;
        const swipeDistanceX = touchEndX - touchStartX;
        const swipeDistanceY = touchEndY - touchStartY;

        // Solo procesar si el movimiento horizontal es mayor que el vertical
        if (Math.abs(swipeDistanceX) > Math.abs(swipeDistanceY) && Math.abs(swipeDistanceX) > swipeThreshold) {
            if (swipeDistanceX > 0 && currentPageIndex > 0) {
                // Deslizar hacia la derecha - página anterior
                showPage(currentPageIndex - 1);
            } else if (swipeDistanceX < 0 && currentPageIndex < totalPages - 1) {
                // Deslizar hacia la izquierda - página siguiente
                showPage(currentPageIndex + 1);
            }
        }
    }

    /**
     * Sets up a slider to display its current value next to its label.
     * @param {string} sliderId - The ID of the range input slider.
     * @param {string} displayId - The ID of the span element to display the value.
     */
    function setupSliderDisplay(sliderId, displayId) {
        const slider = document.getElementById(sliderId);
        const display = document.getElementById(displayId);
        if (slider && display) {
            slider.addEventListener('input', () => {
                display.textContent = slider.value;
                markUnsavedChanges();
                updateProgress();
            });
            display.textContent = slider.value;
        }
    }
    // Setup for all slider displays
    setupSliderDisplay('calidadSueno', 'calidadSuenoValue');
    setupSliderDisplay('intensidadLuzAzul', 'intensidadLuzAzulValue');
    setupSliderDisplay('comidasRealizadas', 'comidasRealizadasValue');
    setupSliderDisplay('satisfaccionComida', 'satisfaccionComidaValue');

    // Date and day of the week logic
    const fechaInput = document.getElementById('fecha');
    const diaSemanaInput = document.getElementById('diaSemana');
    const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

    /**
     * Updates the 'Día de la semana' input based on the selected date.
     */
    function updateDiaSemana() {
        if (fechaInput.value && diaSemanaInput) {
            const date = new Date(fechaInput.value + 'T00:00:00');
            diaSemanaInput.value = dias[date.getDay()];
        } else if (diaSemanaInput) {
            diaSemanaInput.value = '';
        }
    }

    // Set today's date and update day of the week on load and change
    if (fechaInput) {
        fechaInput.addEventListener('change', () => {
            updateDiaSemana();
            markUnsavedChanges();
            updateProgress();
        });
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        if (!fechaInput.value) { // Set today only if no value (e.g. from localStorage)
            fechaInput.value = `${yyyy}-${mm}-${dd}`;
        }
        updateDiaSemana();
    }

    /**
     * Handles the visibility and state of linked input fields based on a checkbox's checked state.
     * If the checkbox is checked, the linked input is enabled and visible. If it's a 'days without' input,
     * it defaults to 0 and becomes read-only. Otherwise, it's cleared.
     * If the checkbox is unchecked, the linked input is disabled, hidden, and its value is cleared,
     * unless it's a 'days without' input, in which case it remains visible and editable.
     * @param {HTMLInputElement} checkbox - The checkbox element.
     * @param {HTMLInputElement|HTMLTextAreaElement} linkedInput - The input or textarea element linked to the checkbox.
     */
    function handleLinkedInputs(checkbox, linkedInput) {
        if (!checkbox || !linkedInput) return;

        const isDaysInput = linkedInput.id.includes('_dias_sin');

        const toggleInputState = () => {
            if (checkbox.checked) {
                linkedInput.style.display = 'block';
                linkedInput.removeAttribute('disabled');
                if (isDaysInput) {
                    linkedInput.value = '0';
                    linkedInput.readOnly = true;
                } else {
                    if (!linkedInput.value) linkedInput.value = ''; // Clear value when enabled only if empty
                }
            } else {
                if (isDaysInput) {
                    linkedInput.style.display = 'block'; // Mantener visible para inputs de días
                    linkedInput.readOnly = false; // Allow manual input if not done
                    // Do NOT hide or clear value for 'days without' inputs when unchecked
                    // User might want to manually enter days without doing the activity
                } else {
                    linkedInput.style.display = 'none';
                    linkedInput.setAttribute('disabled', 'true');
                    linkedInput.value = ''; // Clear value when disabled
                }
            }
        };

        checkbox.addEventListener('change', toggleInputState);
        toggleInputState(); // Set initial state on page load
    }

    // Setup linked inputs for all relevant checkboxes
    document.querySelectorAll('input[type="checkbox"][data-linked-input]').forEach(checkbox => {
        const linkedInputId = checkbox.dataset.linkedInput;
        const linkedInput = document.getElementById(linkedInputId);
        handleLinkedInputs(checkbox, linkedInput);

        // Mejorar área táctil para checkboxes en móviles
        const label = checkbox.closest('.checkbox-label-item');
        if (label) {
            label.addEventListener('click', (e) => {
                if (e.target === checkbox) return; // Evitar doble activación
                e.preventDefault();
                checkbox.checked = !checkbox.checked;
                checkbox.dispatchEvent(new Event('change', { bubbles: true }));
            });
        }
    });

    // Form handling and local storage
    const form = document.getElementById('dailyForm');
    const saveDataBtn = document.getElementById('saveData');
    const loadDataBtn = document.getElementById('loadData');
    const clearDataBtn = document.getElementById('clearData');
    const storageKey = 'dailyFormData';
    const toastNotification = document.getElementById('toastNotification');

    // Progress tracking elements
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    const autoSaveStatus = document.getElementById('autoSaveStatus');

    // Auto-save variables
    let autoSaveTimer;
    let hasUnsavedChanges = false;
    let lastSaveTime = Date.now();

    /**
     * Displays a toast notification with a given message.
     * @param {string} message - The message to display.
     * @param {number} [duration=3000] - How long the toast should be visible in milliseconds.
     */
    function showToast(message, duration = 3000) {
        toastNotification.textContent = message;
        toastNotification.classList.add('show');
        setTimeout(() => { toastNotification.classList.remove('show'); }, duration);
    }

    /**
     * Updates the progress bar based on completed form fields
     */
    function updateProgress() {
        const allFields = form.querySelectorAll('input:not([type="button"]):not([type="submit"]):not([type="reset"]), select, textarea');
        let totalFields = 0;
        let completedFields = 0;

        allFields.forEach(field => {
            // Skip hidden or disabled fields
            if (field.style.display === 'none' || field.disabled) return;

            totalFields++;
            let isCompleted = false;

            if (field.type === 'checkbox' || field.type === 'radio') {
                isCompleted = field.checked;
            } else if (field.type === 'range') {
                isCompleted = true; // Sliders always have a value
            } else {
                isCompleted = field.value.trim() !== '';
            }

            if (isCompleted) {
                completedFields++;
                // Add visual indicator for completed fields
                if (field.type !== 'checkbox' && field.type !== 'radio') {
                    field.classList.remove('field-empty', 'field-pending');
                    field.classList.add('field-completed');
                }
            } else {
                // Add visual indicator for empty fields
                if (field.type !== 'checkbox' && field.type !== 'radio') {
                    field.classList.remove('field-completed');
                    field.classList.add('field-empty');
                }
            }
        });

        // Update progress bar
        const progress = totalFields > 0 ? Math.round((completedFields / totalFields) * 100) : 0;
        progressBar.style.width = `${progress}%`;
        progressText.textContent = `${progress}% completado (${completedFields}/${totalFields} campos)`;

        // Update checkbox visual indicators
        document.querySelectorAll('.checkbox-label-item').forEach(label => {
            const checkbox = label.querySelector('input[type="checkbox"]');
            if (checkbox && checkbox.checked) {
                label.classList.add('completed');
            } else {
                label.classList.remove('completed');
            }
        });

        return progress;
    }

    /**
     * Shows auto-save status with animation
     */
    function showAutoSaveStatus(status = 'saving') {
        autoSaveStatus.className = `auto-save-status show ${status}`;

        if (status === 'saving') {
            autoSaveStatus.innerHTML = `
                <svg class="save-icon" viewBox="0 0 24 24">
                    <path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"/>
                </svg>
                Guardando...
            `;
        } else if (status === 'saved') {
            autoSaveStatus.innerHTML = `
                <svg class="save-icon" viewBox="0 0 24 24">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                </svg>
                Guardado automático
            `;

            // Hide after 3 seconds
            setTimeout(() => {
                autoSaveStatus.classList.remove('show');
            }, 3000);
        }
    }

    /**
     * Marks that there are unsaved changes
     */
    function markUnsavedChanges() {
        hasUnsavedChanges = true;

        // Clear existing timer
        if (autoSaveTimer) {
            clearTimeout(autoSaveTimer);
        }

        // Set new timer for auto-save (5 seconds after last change)
        autoSaveTimer = setTimeout(() => {
            if (hasUnsavedChanges) {
                autoSaveForm();
            }
        }, 5000);
    }

    /**
     * Auto-save form data
     */
    function autoSaveForm() {
        if (!hasUnsavedChanges) return;

        showAutoSaveStatus('saving');

        // Use existing saveForm logic but without toast
        const data = {};
        Array.from(form.elements).forEach(element => {
            const name = element.name;
            if (!name || element.tagName === 'BUTTON') return;

            if (element.type === 'checkbox') {
                data[name] = element.checked;
            } else if (element.type === 'radio') {
                if (element.checked) {
                    data[name] = element.value;
                } else if (!(name in data)) {
                    data[name] = '';
                }
            } else if (element.tagName === 'SELECT' && element.multiple) {
                data[name] = Array.from(element.options).filter(o => o.selected).map(o => o.value);
            } else {
                data[name] = element.value;
            }
        });

        localStorage.setItem(storageKey, JSON.stringify(data));
        hasUnsavedChanges = false;
        lastSaveTime = Date.now();

        setTimeout(() => {
            showAutoSaveStatus('saved');
        }, 500);
    }

    /**
     * Saves the current form data to local storage.
     */
    function saveForm() {
        const data = {};
        // Iterate over all form elements to ensure all values, including unchecked checkboxes and disabled inputs, are saved.
        Array.from(form.elements).forEach(element => {
            const name = element.name;
            // Skip elements without a name, or buttons
            if (!name || element.tagName === 'BUTTON') return;

            if (element.type === 'checkbox') {
                data[name] = element.checked; // Capture true/false directly for checkboxes
            } else if (element.type === 'radio') {
                // Only capture value if checked. If no radio in group is checked, it will remain undefined for now.
                if (element.checked) {
                    data[name] = element.value;
                } else if (!(name in data)) { // If no value has been saved for this radio group yet (i.e., none checked)
                    data[name] = ''; // Save an empty string as default if nothing is checked
                }
            } else if (element.tagName === 'SELECT' && element.multiple) {
                data[name] = Array.from(element.options).filter(o => o.selected).map(o => o.value);
            } else {
                data[name] = element.value;
            }
        });
        localStorage.setItem(storageKey, JSON.stringify(data));
        hasUnsavedChanges = false;
        lastSaveTime = Date.now();
        showToast('¡Registro guardado localmente!');
        updateProgress(); // Update progress after manual save
    }

    /**
     * Loads form data from local storage and populates the form fields.
     */
    function loadForm() {
        const savedData = localStorage.getItem(storageKey);
        if (savedData) {
            const data = JSON.parse(savedData);
            for (const key in data) {
                if (form.elements[key]) {
                    const element = form.elements[key];
                    if (element.type === 'checkbox') {
                        element.checked = data[key];
                        // Trigger change event to update linked inputs' state
                        element.dispatchEvent(new Event('change', { bubbles: true }));
                    } else if (element.nodeName === 'INPUT' && element.type === 'radio') {
                        document.querySelectorAll(`input[name="${key}"]`).forEach(radio => {
                            if (radio.value === data[key]) radio.checked = true;
                        });
                        // If data[key] is an empty string (meaning no radio was checked when saved), ensure no radio is checked
                        if (data[key] === '') {
                            document.querySelectorAll(`input[name="${key}"]`).forEach(radio => radio.checked = false);
                        }
                    } else if (element.type === 'range') {
                        element.value = data[key];
                        // Trigger input event to update slider display values
                        element.dispatchEvent(new Event('input', { bubbles: true }));
                        // Actualizar display manualmente por si acaso
                        const displayId = element.id + 'Value';
                        const display = document.getElementById(displayId);
                        if (display) display.textContent = element.value;
                    } else if (element.tagName === 'SELECT' && element.multiple) {
                        if (Array.isArray(data[key])) {
                            Array.from(element.options).forEach(o => { o.selected = data[key].includes(o.value); });
                        }
                    } else {
                        element.value = data[key];
                    }
                }
            }
            updateDiaSemana(); // Update day of the week after loading date
            updateProgress(); // Update progress after loading data
            showToast('¡Registro cargado desde guardado local!');
        } else {
            // Optional: do not show anything if it's the first load and no data exists
            // showToast('No hay datos guardados para cargar.', 2000); 
        }
        updateProgress(); // Always update progress on load
    }

    /**
     * Clears the form and removes saved data from local storage.
     */
    function clearForm() {
        const confirmation = confirm('¿Estás seguro de que quieres limpiar el formulario y borrar TODOS los datos guardados localmente? Esta acción no se puede rehacer.');
        if (confirmation) {
            form.reset(); // Resets all form fields to their initial state
            localStorage.removeItem(storageKey); // Remove data from local storage

            // Reset sliders to their default values and update their displays
            document.querySelectorAll('input[type="range"]').forEach(slider => {
                slider.value = slider.defaultValue;
                slider.dispatchEvent(new Event('input', { bubbles: true }));
            });

            // Reset date input to today's date and update day of the week
            if (fechaInput) {
                const today = new Date();
                fechaInput.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
                updateDiaSemana();
            }

            // Uncheck all linked checkboxes and reset their linked inputs
            document.querySelectorAll('input[type="checkbox"][data-linked-input]').forEach(checkbox => {
                checkbox.checked = false;
                checkbox.dispatchEvent(new Event('change', { bubbles: true }));
            });
            showPage(0); // Go back to the first page
            updateProgress(); // Update progress after clearing
            showToast('Formulario limpiado y datos borrados.');
        }
    }

    // Event listeners for form action buttons
    if (saveDataBtn) saveDataBtn.addEventListener('click', saveForm);
    if (loadDataBtn) loadDataBtn.addEventListener('click', loadForm);
    if (clearDataBtn) clearDataBtn.addEventListener('click', clearForm);

    loadForm(); // Load data on page load to pre-fill the form if data exists

    // Set up event listeners for form changes to track progress and auto-save
    form.addEventListener('input', (e) => {
        markUnsavedChanges();
        updateProgress();
    });

    form.addEventListener('change', (e) => {
        markUnsavedChanges();
        updateProgress();
    });

    // Initial progress update
    setTimeout(() => {
        updateProgress();
    }, 100);

    // Auto-save every 30 seconds if there are unsaved changes
    setInterval(() => {
        if (hasUnsavedChanges && (Date.now() - lastSaveTime) > 30000) {
            autoSaveForm();
        }
    }, 30000);

    // PDF generation logic
    const previewPdfBtn = document.getElementById('previewPdf');
    const downloadPdfBtn = document.getElementById('downloadPdf');
    const pdfPreviewModal = document.getElementById('pdfPreviewModal');
    const closeModalButton = document.getElementById('closeModalButton');
    const pdfPreviewFrame = document.getElementById('pdfPreviewFrame');
    const { jsPDF } = window.jspdf;

    // Store original button HTML to restore them after loading state
    const originalPreviewHTML = previewPdfBtn ? previewPdfBtn.innerHTML : '';
    const originalDownloadHTML = downloadPdfBtn ? downloadPdfBtn.innerHTML : '';

    /**
     * Sets the loading state for a given button, showing a spinner and disabling it.
     * @param {HTMLButtonElement} button - The button element to update.
     * @param {boolean} isLoading - True to show loading state, false to restore original state.
     * @param {string} actionText - Text to display next to the spinner (e.g., "Generating PDF").
     */
    function setButtonLoadingState(button, isLoading, actionText) {
        if (!button) return;
        if (isLoading) {
            button.disabled = true;
            button.innerHTML = `\n                        <svg class="spinner-svg" viewBox="0 0 50 50">\n                            <circle class="path" cx="25" cy="25" r="20" fill="none" stroke-width="5"></circle>\n                        </svg>\n                        ${actionText}...`;
        } else {
            button.disabled = false;
            if (button.id === 'previewPdf') button.innerHTML = originalPreviewHTML;
            else if (button.id === 'downloadPdf') button.innerHTML = originalDownloadHTML;
        }
    }

    /**
     * Generates a PDF from the form data and either previews it or downloads it.
     * @param {string} action - 'preview' to show in modal, 'download' to download directly.
     */
    async function generatePdf(action = 'preview') {
        const buttonToUpdate = action === 'preview' ? previewPdfBtn : downloadPdfBtn;
        const loadingText = action === 'preview' ? 'Preparando vista' : 'Generando PDF';
        setButtonLoadingState(buttonToUpdate, true, loadingText);

        try {
            // --- 1. Collect raw data from all form elements ---
            const rawData = {};
            Array.from(form.elements).forEach(element => {
                const name = element.name;
                // Skip elements without a name, or buttons, submit/reset types
                if (!name || element.tagName === 'BUTTON' || element.type === 'submit' || element.type === 'reset') return;

                if (element.type === 'checkbox') {
                    rawData[name] = element.checked; // Capture true/false directly
                } else if (element.type === 'radio') {
                    // Only capture value if checked. If no radio in group is checked, it will remain undefined for now.
                    if (element.checked) {
                        rawData[name] = element.value;
                    }
                } else if (element.type === 'select-multiple') {
                    rawData[name] = Array.from(element.options).filter(o => o.selected).map(o => o.value);
                } else {
                    rawData[name] = element.value;
                }
            });

            // --- 2. Format data for PDF display ---
            const data = {};
            for (const key in rawData) {
                if (typeof rawData[key] === 'boolean') {
                    data[key] = rawData[key] ? 'Sí' : 'No';
                } else if (rawData[key] === null || rawData[key] === '' || rawData[key] === undefined) {
                    data[key] = 'No especificado';
                } else {
                    data[key] = rawData[key];
                }
            }

            // Ensure unselected radio fields also show 'No especificado' or 'No'
            // This is necessary for radio groups where no option might have been checked
            if (!('desvelo' in data)) { // If 'desvelo' was not assigned (because no radio was checked)
                data.desvelo = 'No';
            }

            // Organize data into sections for autoTable
            const sections = [
                {
                    title: "Información General",
                    fields: [
                        { label: "Nombre", value: data.nombre || 'No especificado' },
                        { label: "Fecha", value: data.fecha || 'No especificado' },
                        { label: "Día de la semana", value: data.diaSemana || 'No especificado' }
                    ]
                },
                {
                    title: "Prioridades del Día",
                    fields: [
                        { label: "Recoger desechos de los perros", value: data.prioridad_perros },
                        { label: "Lavar los trastes del día", value: data.prioridad_trastes },
                        { label: "Barrer", value: data.prioridad_barrer },
                        { label: "Levantar cama", value: data.prioridad_cama },
                        { label: "Lavarse los dientes", value: data.prioridad_dientes },
                        { label: "Beber suficiente agua", value: data.prioridad_agua },
                        { label: "Hacer ejercicio", value: data.prioridad_ejercicio },
                        { label: "Cepillar mascotas", value: data.prioridad_mascotas_cepillar },
                        { label: "Aprender algo nuevo", value: data.prioridad_aprender },
                        { label: "Avanzar en la tesis", value: data.prioridad_tesis }
                    ]
                },
                {
                    title: "Área Descanso",
                    fields: [
                        { label: "Horas dormidas", value: `${data.horasDormidasValor || '0'} ${data.horasDormidasUnidad || 'horas'}` },
                        { label: "Calidad de sueño", value: `${data.calidadSueno || 'N/A'}/5` },
                        { label: "Intensidad de luz azul", value: `${data.intensidadLuzAzul || 'N/A'}/10` },
                        { label: "Desvelo noche anterior", value: data.desvelo || 'No' } // Default for radio group
                    ]
                },
                {
                    title: "Higiene Personal",
                    fields: [
                        { label: "Lavarse los dientes", value: `${data.higiene_lavar_dientes}${data.higiene_lavar_dientes === 'No' ? ' (Días sin: ' + (data.higiene_lavar_dientes_dias_sin || '0') + ')' : ''}` },
                        { label: "Peinarse", value: `${data.higiene_peinarse}${data.higiene_peinarse === 'No' ? ' (Días sin: ' + (data.higiene_peinarse_dias_sin || '0') + ')' : ''}` },
                        { label: "Rasurarse", value: `${data.higiene_rasurarse}${data.higiene_rasurarse === 'No' ? ' (Días sin: ' + (data.higiene_rasurarse_dias_sin || '0') + ')' : ''}` },
                        { label: "Lavarse (cara/cuerpo rápido)", value: `${data.higiene_lavarse_cara_cuerpo}${data.higiene_lavarse_cara_cuerpo === 'No' ? ' (Días sin: ' + (data.higiene_lavarse_cara_cuerpo_dias_sin || '0') + ')' : ''}` },
                        { label: "Bañarse", value: `${data.higiene_banarse}${data.higiene_banarse === 'No' ? ' (Días sin: ' + (data.higiene_banarse_dias_sin || '0') + ')' : ''}` }
                    ]
                },
                {
                    title: "Alimentación",
                    fields: [
                        { label: "Comidas realizadas", value: `${data.comidasRealizadas || '0'}/3` },
                        { label: "Satisfacción comida", value: `${data.satisfaccionComida || 'N/A'}/10` },
                        { label: "Comida ordinaria", value: data.tipo_comida_ordinaria },
                        { label: "Comida especial", value: data.tipo_comida_especial },
                        { label: "Tomar café", value: `${data.tipo_cafe}${data.tipo_cafe === 'Sí' ? ' (' + (data.cantidad_cafe || '0') + ' tazas)' : ''}` },
                        { label: "Tomar bebidas energéticas", value: `${data.tipo_bebidas_energeticas}${data.tipo_bebidas_energeticas === 'Sí' ? ' (' + (data.cantidad_bebidas_energeticas || '0') + ' unidades)' : ''}` },
                        { label: "Hora bebida energética", value: data.horaBebidaEnergetica || 'No especificado' },
                        { label: "Tomar refresco", value: `${data.consumo_refresco}${data.consumo_refresco === 'Sí' ? ' (' + (data.cantidad_refresco || '0') + ' vasos/latas)' : ''}` },
                        { label: "Comer pan", value: `${data.consumo_pan}${data.consumo_pan === 'Sí' ? ' (' + (data.cantidad_pan || '0') + ' piezas)' : ''}` },
                        { label: "Snack Salado", value: `${data.consumo_salado}${data.consumo_salado === 'Sí' ? ' (' + (data.cantidad_salado || '0') + ' porciones)' : ''}` },
                        { label: "Snack Dulce", value: `${data.consumo_dulce}${data.consumo_dulce === 'Sí' ? ' (' + (data.cantidad_dulce || '0') + ' porciones)' : ''}` },
                        { label: "Carbohidratos refinados extra", value: `${data.consumo_carbohidratos_extra}${data.consumo_carbohidratos_extra === 'Sí' ? ': ' + (data.tipo_carbohidratos_extra || 'No especificado') : ''}` },
                        { label: "Días consecutivos comiendo azúcar", value: data.dias_consecutivos_azucar || '0' }
                    ]
                },
                {
                    title: "Labores del Hogar",
                    fields: [
                        { label: "Lavar ropa", value: `${data.labores_lavar_ropa}${data.labores_lavar_ropa === 'No' ? ' (Días sin: ' + (data.labores_lavar_ropa_dias_sin || '0') + ')' : ''}` },
                        { label: "Lavar pisos", value: `${data.labores_lavar_pisos}${data.labores_lavar_pisos === 'No' ? ' (Días sin: ' + (data.labores_lavar_pisos_dias_sin || '0') + ')' : ''}` },
                        { label: "Lavar patios", value: `${data.labores_lavar_patios}${data.labores_lavar_patios === 'No' ? ' (Días sin: ' + (data.labores_lavar_patios_dias_sin || '0') + ')' : ''}` },
                        { label: "Escombrar cuarto", value: `${data.labores_escombrar_cuarto}${data.labores_escombrar_cuarto === 'No' ? ' (Días sin: ' + (data.labores_escombrar_cuarto_dias_sin || '0') + ')' : ''}` },
                        { label: "Lavar el baño", value: `${data.labores_lavar_bano}${data.labores_lavar_bano === 'No' ? ' (Días sin: ' + (data.labores_lavar_bano_dias_sin || '0') + ')' : ''}` },
                        { label: "Tirar la basura", value: `${data.labores_tirar_basura}${data.labores_tirar_basura === 'No' ? ' (Días sin: ' + (data.labores_tirar_basura_dias_sin || '0') + ')' : ''}` },
                        { label: "Escombrar escritorio", value: `${data.labores_escombrar_escritorio}${data.labores_escombrar_escritorio === 'No' ? ' (Días sin: ' + (data.labores_escombrar_escritorio_dias_sin || '0') + ')' : ''}` },
                        { label: "Cepillar pelo de mascotas", value: `${data.labores_cepillar_pelo_mascotas}${data.labores_cepillar_pelo_mascotas === 'No' ? ' (Días sin: ' + (data.labores_cepillar_pelo_mascotas_dias_sin || '0') + ')' : ''}` }
                    ]
                },
                {
                    title: "Estudio",
                    fields: [
                        { label: "Avanzar en la tesis", value: `${data.estudio_avanzar_tesis}${data.estudio_avanzar_tesis === 'No' ? ' (Días sin: ' + (data.estudio_avanzar_tesis_dias_sin || '0') + ')' : ''}` }
                    ]
                },
                {
                    title: "Reflexiones acerca del día",
                    fields: [
                        { label: "Mis pensamientos", value: data.reflexionesDia || 'No especificado' }
                    ]
                }
            ];

            // Crear PDF
            const doc = new jsPDF();

            // Título principal del documento
            doc.setFontSize(22);
            doc.text("Plantilla de Organización Diaria", 15, 20);
            doc.setFontSize(10); // Restaurar tamaño de fuente para el resto

            let yPosition = 30; // Posición inicial para la primera sección

            // Iterar sobre las secciones y agregar tablas al PDF
            sections.forEach(section => {
                // Comprobar si hay suficiente espacio para la sección
                // Si no, agregar una nueva página
                // El cálculo de espacio es aproximado: (número de filas * altura por fila) + espacio para título
                const sectionHeightApprox = 10 + (section.fields.length * (9 + 2)); // Título + filas (9px texto, 2px padding)
                if (yPosition + sectionHeightApprox > doc.internal.pageSize.getHeight() - 20) { // 20 para márgenes
                    doc.addPage();
                    yPosition = 20; // Reiniciar posición Y en la nueva página
                }

                // Título de la sección
                doc.setFontSize(14);
                doc.setFont(undefined, 'bold');
                doc.text(section.title, 15, yPosition);
                doc.setFontSize(10);
                doc.setFont(undefined, 'normal');
                yPosition += 8;

                // Preparar datos para la tabla
                const tableData = section.fields.map(field => [field.label, field.value]);

                // Generar la tabla
                doc.autoTable({
                    startY: yPosition,
                    head: [['Campo', 'Valor']],
                    body: tableData,
                    styles: { fontSize: 9, cellPadding: 2, overflow: 'linebreak' }, // Menor padding, permite saltos de línea
                    columnStyles: {
                        0: { fontStyle: 'bold', cellWidth: 70 }, // Ancho para el campo
                        1: { cellWidth: 'auto' } // Auto para el valor
                    },
                    margin: { left: 15, right: 15 },
                    // Hook para añadir un pie de página en cada página si la tabla se extiende
                    didDrawPage: function (data) {
                        let footerY = doc.internal.pageSize.getHeight() - 10;
                        doc.setFontSize(8);
                        doc.text(`Página ${doc.internal.getNumberOfPages()}`, doc.internal.pageSize.getWidth() - 20, footerY);
                    }
                });

                yPosition = doc.lastAutoTable.finalY + 10; // Actualizar la posición Y para la siguiente sección
            });

            // Acción final (preview o download)
            const fechaValue = document.getElementById('fecha').value;
            const nombreArchivo = `organizacion_diaria_${fechaValue || 'sin_fecha'}.pdf`;

            if (action === 'preview') {
                const pdfBlob = doc.output('blob');
                const blobUrl = URL.createObjectURL(pdfBlob);
                pdfPreviewFrame.src = blobUrl;
                pdfPreviewModal.style.display = 'flex'; // Usar flex para centrar mejor
                showToast('Vista previa generada.', 2000);
            } else {
                doc.save(nombreArchivo);
                showToast('PDF descargado con éxito.');
            }

        } catch (error) {
            console.error('Error generando PDF:', error);
            showToast('Error al generar el PDF. Revise la consola del navegador (F12).', 4000);
        } finally {
            setButtonLoadingState(buttonToUpdate, false);
        }
    }

    if (previewPdfBtn) previewPdfBtn.addEventListener('click', () => generatePdf('preview'));
    if (downloadPdfBtn) downloadPdfBtn.addEventListener('click', () => generatePdf('download'));

    if (closeModalButton) closeModalButton.addEventListener('click', () => {
        pdfPreviewModal.style.display = 'none';
        pdfPreviewFrame.src = 'about:blank'; // Limpiar el iframe
    });

    window.addEventListener('click', (event) => {
        if (event.target === pdfPreviewModal) {
            pdfPreviewModal.style.display = 'none';
            pdfPreviewFrame.src = 'about:blank';
        }
    });
});