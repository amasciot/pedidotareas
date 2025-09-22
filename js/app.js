document.addEventListener('DOMContentLoaded', function() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const fileInfo = document.getElementById('fileInfo');
    const fileName = document.getElementById('fileName');
    const previewSection = document.getElementById('previewSection');
    const previewTable = document.getElementById('previewTable');
    const resultSection = document.getElementById('resultSection');
    const resultTable = document.getElementById('resultTable');
    const processBtn = document.getElementById('processBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    
    let originalData = [];
    let processedData = [];
    
    // Configurar área de carga
    uploadArea.addEventListener('click', () => fileInput.click());
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.backgroundColor = '#f0f8ff';
    });
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.backgroundColor = '';
    });
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.backgroundColor = '';
        
        if (e.dataTransfer.files.length) {
            handleFile(e.dataTransfer.files[0]);
        }
    });
    
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length) {
            handleFile(e.target.files[0]);
        }
    });
    
    // Procesar archivo
    processBtn.addEventListener('click', processData);
    downloadBtn.addEventListener('click', downloadResult);
    
    function handleFile(file) {
        // Verificar que sea un archivo de texto
        if (!file.name.match(/\.(txt|tsv|csv)$/i)) {
            alert('Por favor, selecciona un archivo de texto (.txt, .tsv o .csv)');
            return;
        }
        
        fileName.textContent = file.name;
        fileInfo.style.display = 'block';
        
        const reader = new FileReader();
        reader.onload = function(e) {
            const content = e.target.result;
            parseFileContent(content);
        };
        reader.readAsText(file);
    }
    
    function parseFileContent(content) {
        const lines = content.split('\n').filter(line => line.trim() !== '');
        
        if (lines.length < 2) {
            alert('El archivo no contiene datos válidos');
            return;
        }
        
        // Obtener encabezados (primera línea) - separados por tabulaciones
        const headers = lines[0].split('\t').map(header => header.trim());
        
        // Verificar que tenga las columnas necesarias
        const requiredColumns = ['Calle/Avenida y altura', 'Localidad'];
        const hasRequiredColumns = requiredColumns.every(col => 
            headers.includes(col)
        );
        
        if (!hasRequiredColumns) {
            alert('El archivo no tiene las columnas requeridas: "Calle/Avenida y altura" y "Localidad"');
            return;
        }
        
        // Procesar datos
        originalData = [];
        
        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split('\t').map(value => value.trim());
            const rowData = {};
            
            headers.forEach((header, index) => {
                if (values[index] !== undefined) {
                    rowData[header] = values[index];
                }
            });
            
            if (Object.keys(rowData).length > 0) {
                originalData.push(rowData);
            }
        }
        
        // Mostrar vista previa
        displayPreview(originalData, headers);
        previewSection.style.display = 'block';
        resultSection.style.display = 'none';
        downloadBtn.style.display = 'none';
    }
    
    function displayPreview(data, headers) {
        // Limpiar tabla
        previewTable.innerHTML = '';
        
        // Crear encabezados
        const headerRow = document.createElement('tr');
        
        headers.forEach(header => {
            const th = document.createElement('th');
            th.textContent = header;
            headerRow.appendChild(th);
        });
        
        previewTable.appendChild(headerRow);
        
        // Crear filas de datos (mostrar máximo 20 filas en vista previa)
        const displayData = data.slice(0, 20);
        
        displayData.forEach(row => {
            const tr = document.createElement('tr');
            
            headers.forEach(header => {
                const td = document.createElement('td');
                td.textContent = row[header] || '';
                tr.appendChild(td);
            });
            
            previewTable.appendChild(tr);
        });
        
        // Mostrar mensaje si hay más filas
        if (data.length > 20) {
            const infoRow = document.createElement('tr');
            const infoCell = document.createElement('td');
            infoCell.colSpan = headers.length;
            infoCell.textContent = `... y ${data.length - 20} filas más`;
            infoCell.style.textAlign = 'center';
            infoCell.style.fontStyle = 'italic';
            infoCell.style.color = '#666';
            infoRow.appendChild(infoCell);
            previewTable.appendChild(infoRow);
        }
    }
    
    function processData() {
        if (originalData.length === 0) {
            alert('No hay datos para procesar');
            return;
        }
        
        processedData = [];
        
        originalData.forEach(row => {
            const processedRow = {...row};
            
            // Combinar columnas
            const street = row['Calle/Avenida y altura'] || '';
            const location = row['Localidad'] || '';
            const combined = `${street}, ${location}`;
            
            // Normalizar texto
            processedRow['Dirección Combinada'] = normalizeText(combined);
            
            processedData.push(processedRow);
        });
        
        // Mostrar resultado
        displayResult(processedData);
        resultSection.style.display = 'block';
        downloadBtn.style.display = 'inline-block';
        
        alert(`Planilla procesada correctamente. Se procesaron ${processedData.length} registros. Ya puedes descargar el resultado.`);
    }
    
    function normalizeText(text) {
        // Reemplazar caracteres especiales
        return text
            .normalize('NFD') // Descomponer caracteres acentuados
            .replace(/[\u0300-\u036f]/g, '') // Eliminar diacríticos
            .replace(/ñ/g, 'n') // Reemplazar ñ con n
            .replace(/Ñ/g, 'N') // Reemplazar Ñ con N
            .replace(/ü/g, 'u') // Reemplazar ü con u
            .replace(/Ü/g, 'U'); // Reemplazar Ü con U
    }
    
    function displayResult(data) {
        // Limpiar tabla
        resultTable.innerHTML = '';
        
        // Crear encabezados
        if (data.length > 0) {
            const headers = Object.keys(data[0]);
            const headerRow = document.createElement('tr');
            
            headers.forEach(header => {
                const th = document.createElement('th');
                th.textContent = header;
                headerRow.appendChild(th);
            });
            
            resultTable.appendChild(headerRow);
            
            // Crear filas de datos (mostrar máximo 20 filas)
            const displayData = data.slice(0, 20);
            
            displayData.forEach(row => {
                const tr = document.createElement('tr');
                
                headers.forEach(header => {
                    const td = document.createElement('td');
                    td.textContent = row[header] || '';
                    tr.appendChild(td);
                });
                
                resultTable.appendChild(tr);
            });
            
            // Mostrar mensaje si hay más filas
            if (data.length > 20) {
                const infoRow = document.createElement('tr');
                const infoCell = document.createElement('td');
                infoCell.colSpan = headers.length;
                infoCell.textContent = `... y ${data.length - 20} filas más`;
                infoCell.style.textAlign = 'center';
                infoCell.style.fontStyle = 'italic';
                infoCell.style.color = '#666';
                infoRow.appendChild(infoCell);
                resultTable.appendChild(infoRow);
            }
        }
    }
    
    function downloadResult() {
        if (processedData.length === 0) {
            alert('No hay datos procesados para descargar');
            return;
        }
        
        // Convertir a CSV separado por punto y coma
        let csvContent = '';
        
        // Encabezados
        const headers = Object.keys(processedData[0]);
        csvContent += headers.join(';') + '\n';
        
        // Datos
        processedData.forEach(row => {
            const values = headers.map(header => {
                let value = row[header] || '';
                // Escapar valores que contengan punto y coma o comillas
                if (value.includes(';') || value.includes('"') || value.includes('\n')) {
                    value = '"' + value.replace(/"/g, '""') + '"';
                }
                return value;
            });
            csvContent += values.join(';') + '\n';
        });
        
        // Crear y descargar archivo
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', 'planilla_procesada.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
});