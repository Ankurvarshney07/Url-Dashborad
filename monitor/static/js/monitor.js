// // monitor/static/js/monitor.js
// document.addEventListener('DOMContentLoaded', function() {
//     const tableBody = document.getElementById('status-table-body');
//     const statusApiUrl = '/api/statuses/';
//     const pollInterval = 30000; // 30 seconds

//     /**
//      * Fetches the latest status data from the API.
//      */
//     async function fetchStatus() {
//         try {
//             const response = await fetch(statusApiUrl);
//             if (!response.ok) {
//                 throw new Error(`HTTP error! status: ${response.status}`);
//             }
//             const data = await response.json();
//             updateDashboard(data);
//         } catch (error) {
//             console.error('Failed to fetch status data:', error);
//             // Optionally, show a user-facing error message
//             tableBody.innerHTML = `
//                 <tr>
//                     <td colspan="5" class="text-center text-red-400 p-4">
//                         Failed to load data. Please check the server logs.
//                     </td>
//                 </tr>
//             `;
//         }
//     }

//     /**
//      * Updates the HTML table with the new status data.
//      * @param {Array} statuses - An array of status objects from the API.
//      */
//     function updateDashboard(statuses) {
//         tableBody.innerHTML = ''; // Clear existing rows
//         if (statuses.length === 0) {
//             tableBody.innerHTML = `
//                 <tr>
//                     <td colspan="5" class="text-center text-gray-400 p-4">
//                         No URLs configured for monitoring.
//                     </td>
//                 </tr>
//             `;
//             return;
//         }

//         statuses.forEach(status => {
//             const isUp = status.is_up;
//             const statusColorClass = isUp ? 'bg-emerald-500' : 'bg-red-500';
//             const statusText = isUp ? 'OK' : (status.status_code ? 'DOWN' : 'ERROR');
//             const statusCircleClass = isUp ? 'bg-emerald-500' : 'bg-red-500';

//             const row = document.createElement('tr');
//             row.className = `transition-colors duration-200 hover:bg-gray-700`;
//             row.innerHTML = `
//                 <td class="px-6 py-4 whitespace-nowrap">
//                     <div class="flex items-center">
//                         <div class="h-2.5 w-2.5 rounded-full ${statusCircleClass} mr-2"></div>
//                         <span class="font-medium text-lg text-white">${status.alias}</span>
//                     </div>
//                 </td>
//                 <td class="px-6 py-4">
//                     <span class="text-gray-400 font-mono text-sm">${status.url}</span>
//                 </td>
//                 <td class="px-6 py-4 whitespace-nowrap">
//                     <span class="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${statusColorClass} text-white">
//                         ${status.status_code || 'N/A'} - ${statusText}
//                     </span>
//                 </td>
//                 <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
//                     ${status.response_time_ms ? `${status.response_time_ms.toFixed(2)} ms` : 'N/A'}
//                 </td>
//                 <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                     ${status.checked_at ? new Date(status.checked_at).toLocaleString() : 'N/A'}
//                 </td>
//             `;
//             tableBody.appendChild(row);
//         });
//     }
    
//     // Initial fetch and start polling
//     fetchStatus();
//     setInterval(fetchStatus, pollInterval);
// });







// // monitor/static/js/monitor.js
// document.addEventListener('DOMContentLoaded', function() {
//     const tableBody = document.getElementById('status-table-body');
//     const sitemapForm = document.getElementById('sitemap-form');
//     const sitemapUrlInput = document.getElementById('sitemap-url-input');
//     const sitemapMessage = document.getElementById('sitemap-message');
//     const sitemapButton = sitemapForm ? sitemapForm.querySelector('button') : null;
    
//     const intervalForm = document.getElementById('interval-form');
//     const intervalInput = document.getElementById('interval-input');
//     const intervalMessage = document.getElementById('interval-message');
//     const intervalButton = intervalForm ? intervalForm.querySelector('button') : null;

//     const prevPageBtn = document.getElementById('prev-page-btn');
//     const nextPageBtn = document.getElementById('next-page-btn');
//     const pageInfoSpan = document.getElementById('page-info');
    
//     const statusApiUrl = '/api/statuses/';
//     const configApiUrl = '/api/config/';
//     const sitemapCrawlApiUrl = '/api/sitemap-crawl/';
    
//     let pollInterval = 30000; // Default to 30 seconds
//     let pollingTimerId = null;
//     let currentPage = 1;
//     let numPages = 1;

//     /**
//      * Fetches the latest status data from the API.
//      */
//     async function fetchStatus() {
//         try {
//             console.log(`Fetching status for page ${currentPage}...`);
//             const response = await fetch(`${statusApiUrl}?page=${currentPage}`);
//             if (!response.ok) {
//                 throw new Error(`HTTP error! status: ${response.status}`);
//             }
//             const data = await response.json();
            
//             // Log the raw data to check its structure
//             console.log('Raw API response data:', data);

//             // Check if the expected data structure exists and is an array
//             if (data && Array.isArray(data.results)) {
//                 console.log('API call successful. Data received:', data);
//                 updateDashboard(data.results);
//                 updatePagination(data);
//             } else {
//                 // If 'results' is missing or not an array, log the response and show a message
//                 console.error('API response is missing "results" key or is not an array:', data);
//                 tableBody.innerHTML = `
//                     <tr>
//                         <td colspan="5" class="text-center text-red-400 p-4">
//                             Unexpected data format from server.
//                         </td>
//                     </tr>
//                 `;
//             }
//         } catch (error) {
//             console.error('Failed to fetch status data:', error);
//             tableBody.innerHTML = `
//                 <tr>
//                     <td colspan="5" class="text-center text-red-400 p-4">
//                         Failed to load data. Please check the server logs.
//                     </td>
//                 </tr>
//             `;
//         }
//     }

//     /**
//      * Updates the pagination controls based on the API response.
//      * @param {Object} data - The full response data with pagination info.
//      */
//     function updatePagination(data) {
//         currentPage = data.page_number;
//         numPages = data.num_pages;
//         pageInfoSpan.textContent = `Page ${currentPage} of ${numPages}`;
//         prevPageBtn.disabled = !data.has_previous;
//         nextPageBtn.disabled = !data.has_next;
//     }

//     /**
//      * Starts or restarts the polling timer with the current interval.
//      */
//     function startPolling() {
//         if (pollingTimerId) {
//             clearInterval(pollingTimerId);
//         }
//         pollingTimerId = setInterval(fetchStatus, pollInterval);
//         console.log(`Polling started with a new interval of ${pollInterval / 1000} seconds.`);
//     }

//     /**
//      * Updates the HTML table with the new status data.
//      * @param {Array} statuses - An array of status objects from the API.
//      */
//     function updateDashboard(statuses) {
//         tableBody.innerHTML = ''; // Clear existing rows
//         if (statuses.length === 0) {
//             tableBody.innerHTML = `
//                 <tr>
//                     <td colspan="5" class="text-center text-gray-400 p-4">
//                         No URLs configured for monitoring.
//                     </td>
//                 </tr>
//             `;
//             return;
//         }

//         statuses.forEach(status => {
//             const isUp = status.is_up;
//             const statusColorClass = isUp ? 'bg-emerald-500' : 'bg-red-500';
//             const statusText = isUp ? 'OK' : (status.status_code ? 'DOWN' : 'ERROR');
//             const statusCircleClass = isUp ? 'bg-emerald-500' : 'bg-red-500';

//             const row = document.createElement('tr');
//             row.className = `transition-colors duration-200 hover:bg-gray-700`;
//             row.innerHTML = `
//                 <td class="px-6 py-4 whitespace-nowrap">
//                     <div class="flex items-center">
//                         <div class="h-2.5 w-2.5 rounded-full ${statusCircleClass} mr-2"></div>
//                         <span class="font-medium text-lg text-white">${status.alias}</span>
//                     </div>
//                 </td>
//                 <td class="px-6 py-4">
//                     <span class="text-gray-400 font-mono text-sm">${status.url}</span>
//                 </td>
//                 <td class="px-6 py-4 whitespace-nowrap">
//                     <span class="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${statusColorClass} text-white">
//                         ${status.status_code || 'N/A'} - ${statusText}
//                     </span>
//                 </td>
//                 <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
//                     ${status.response_time_ms ? `${status.response_time_ms.toFixed(2)} ms` : 'N/A'}
//                 </td>
//                 <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                     ${status.checked_at ? new Date(status.checked_at).toLocaleString() : 'N/A'}
//                 </td>
//             `;
//             tableBody.appendChild(row);
//         });
//     }

//     // --- Pagination Event Listeners ---
//     prevPageBtn.addEventListener('click', () => {
//         if (currentPage > 1) {
//             currentPage--;
//             fetchStatus();
//         }
//     });

//     nextPageBtn.addEventListener('click', () => {
//         if (currentPage < numPages) {
//             currentPage++;
//             fetchStatus();
//         }
//     });

//     /**
//      * Fetches the current polling interval from the backend and updates the UI.
//      */
//     async function fetchInterval() {
//         try {
//             const response = await fetch(configApiUrl);
//             const data = await response.json();
//             pollInterval = data.check_interval_seconds * 1000;
//             intervalInput.value = data.check_interval_seconds;
//             startPolling();
//         } catch (error) {
//             console.error('Failed to fetch polling interval:', error);
//         }
//     }

//     /**
//      * Handles the sitemap crawl form submission.
//      */
//     if (sitemapForm) {
//         sitemapForm.addEventListener('submit', async function(e) {
//             console.log('Sitemap form submission event detected.');
            
//             e.preventDefault();
//             const sitemapUrl = sitemapUrlInput.value;
//             if (!sitemapUrl) {
//                 sitemapMessage.textContent = 'Please enter a sitemap URL.';
//                 sitemapMessage.className = 'mt-4 text-sm text-red-400';
//                 return;
//             }

//             sitemapMessage.textContent = 'Scheduling crawl... Please wait.';
//             sitemapMessage.className = 'mt-4 text-sm text-yellow-400';
//             if (sitemapButton) sitemapButton.disabled = true;

//             try {
//                 const response = await fetch(sitemapCrawlApiUrl, {
//                     method: 'POST',
//                     headers: {'Content-Type': 'application/json', 'X-CSRFToken': getCookie('csrftoken')},
//                     body: JSON.stringify({ sitemap_url: sitemapUrl })
//                 });
//                 const data = await response.json();
//                 if (response.ok) {
//                     sitemapMessage.textContent = 'Crawl task scheduled! New URLs will appear shortly.';
//                     sitemapMessage.className = 'mt-4 text-sm text-emerald-400';
//                     sitemapUrlInput.value = '';
//                     currentPage = 1; // Go to the first page after adding new URLs
//                     fetchStatus();
//                 } else {
//                     sitemapMessage.textContent = `Error: ${data.error}`;
//                     sitemapMessage.className = 'mt-4 text-sm text-red-400';
//                 }
//             } catch (error) {
//                 console.error('Sitemap fetch request failed:', error);
//                 sitemapMessage.textContent = `An unexpected error occurred: ${error}`;
//                 sitemapMessage.className = 'mt-4 text-sm text-red-400';
//             } finally {
//                 if (sitemapButton) sitemapButton.disabled = false;
//             }
//         });
//     } else {
//         console.error('Sitemap form element with ID "sitemap-form" not found.');
//     }

//     /**
//      * Handles the polling interval form submission.
//      */
//     if (intervalForm) {
//         intervalForm.addEventListener('submit', async function(e) {
//             e.preventDefault();
//             const newInterval = parseInt(intervalInput.value, 10);
//             if (isNaN(newInterval) || newInterval < 5) {
//                 intervalMessage.textContent = 'Interval must be a number of 5 or greater.';
//                 intervalMessage.className = 'mt-4 text-sm text-red-400';
//                 return;
//             }

//             intervalMessage.textContent = 'Saving new interval...';
//             intervalMessage.className = 'mt-4 text-sm text-yellow-400';
//             if (intervalButton) intervalButton.disabled = true;

//             try {
//                 const response = await fetch(configApiUrl, {
//                     method: 'POST',
//                     headers: {'Content-Type': 'application/json', 'X-CSRFToken': getCookie('csrftoken')},
//                     body: JSON.stringify({ interval: newInterval })
//                 });
//                 const data = await response.json();
//                 if (response.ok) {
//                     pollInterval = data.new_interval * 1000;
//                     startPolling(); // Restart polling with the new interval
//                     intervalMessage.textContent = `Interval updated to ${data.new_interval} seconds!`;
//                     intervalMessage.className = 'mt-4 text-sm text-emerald-400';
//                 } else {
//                     intervalMessage.textContent = `Error: ${data.error}`;
//                     intervalMessage.className = 'mt-4 text-sm text-red-400';
//                 }
//             } catch (error) {
//                 intervalMessage.textContent = `An unexpected error occurred: ${error}`;
//                 intervalMessage.className = 'mt-4 text-sm text-red-400';
//             } finally {
//                 if (intervalButton) intervalButton.disabled = false;
//             }
//         });
//     } else {
//         console.error('Interval form element with ID "interval-form" not found.');
//     }
    
//     /**
//      * Helper function to get CSRF token from cookies.
//      */
//     function getCookie(name) {
//         let cookieValue = null;
//         if (document.cookie && document.cookie !== '') {
//             const cookies = document.cookie.split(';');
//             for (let i = 0; i < cookies.length; i++) {
//                 const cookie = cookies[i].trim();
//                 if (cookie.startsWith(name + '=')) {
//                     cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
//                     break;
//                 }
//             }
//         }
//         return cookieValue;
//     }
    
//     // Initial fetch and start polling
//     fetchStatus();
//     fetchInterval();
// });





// // monitor/static/js/monitor.js
// document.addEventListener('DOMContentLoaded', function() {
//     const tableBody = document.getElementById('status-table-body');
//     const sitemapForm = document.getElementById('sitemap-form');
//     const sitemapUrlInput = document.getElementById('sitemap-url-input');
//     const sitemapMessage = document.getElementById('sitemap-message');
//     const sitemapButton = sitemapForm ? sitemapForm.querySelector('button') : null;
    
//     const intervalForm = document.getElementById('interval-form');
//     const intervalInput = document.getElementById('interval-input');
//     const intervalMessage = document.getElementById('interval-message');
//     const intervalButton = intervalForm ? intervalForm.querySelector('button') : null;

//     const prevPageBtn = document.getElementById('prev-page-btn');
//     const nextPageBtn = document.getElementById('next-page-btn');
//     const pageInfoSpan = document.getElementById('page-info');
    
//     const statusApiUrl = '/api/statuses/';
//     const configApiUrl = '/api/config/';
//     const sitemapCrawlApiUrl = '/api/sitemap-crawl/';
    
//     let pollInterval = 30000; // Default to 30 seconds
//     let pollingTimerId = null;
//     let currentPage = 1;
//     let numPages = 1;

//     /**
//      * Fetches the latest status data from the API.
//      */
//     async function fetchStatus() {
//         try {
//             const response = await fetch(`${statusApiUrl}?page=${currentPage}`);
//             if (!response.ok) {
//                 throw new Error(`HTTP error! status: ${response.status}`);
//             }
//             const data = await response.json();
            
//             if (data && Array.isArray(data.results)) {
//                 updateDashboard(data.results);
//                 updatePagination(data);
//             } else {
//                 console.error('API response is missing "results" key or is not an array:', data);
//                 tableBody.innerHTML = `
//                     <tr>
//                         <td colspan="5" class="text-center text-red-400 p-4">
//                             Unexpected data format from server.
//                         </td>
//                     </tr>
//                 `;
//             }
//         } catch (error) {
//             console.error('Failed to fetch status data:', error);
//             tableBody.innerHTML = `
//                 <tr>
//                     <td colspan="5" class="text-center text-red-400 p-4">
//                         Failed to load data. Please check the server logs.
//                     </td>
//                 </tr>
//             `;
//         }
//     }

//     /**
//      * Updates the pagination controls based on the API response.
//      * @param {Object} data - The full response data with pagination info.
//      */
//     function updatePagination(data) {
//         currentPage = data.page_number;
//         numPages = data.num_pages;
//         pageInfoSpan.textContent = `Page ${currentPage} of ${numPages}`;
//         prevPageBtn.disabled = !data.has_previous;
//         nextPageBtn.disabled = !data.has_next;
//     }

//     /**
//      * Starts or restarts the polling timer with the current interval.
//      */
//     function startPolling() {
//         if (pollingTimerId) {
//             clearInterval(pollingTimerId);
//         }
//         pollingTimerId = setInterval(fetchStatus, pollInterval);
//         console.log(`Polling started with a new interval of ${pollInterval / 1000} seconds.`);
//     }

//     /**
//      * Updates the HTML table with the new status data.
//      * @param {Array} statuses - An array of status objects from the API.
//      */
//     function updateDashboard(statuses) {
//         tableBody.innerHTML = ''; // Clear existing rows
//         if (statuses.length === 0) {
//             tableBody.innerHTML = `
//                 <tr>
//                     <td colspan="5" class="text-center text-gray-400 p-4">
//                         No URLs configured for monitoring.
//                     </td>
//                 </tr>
//             `;
//             return;
//         }

//         statuses.forEach(status => {
//             const isUp = status.is_up;
//             const statusColorClass = isUp ? 'bg-emerald-500' : 'bg-red-500';
//             const statusText = isUp ? 'OK' : (status.status_code ? 'DOWN' : 'ERROR');
//             const statusCircleClass = isUp ? 'bg-emerald-500' : 'bg-red-500';
            
//             // Truncate long aliases for better UI, and use a title attribute for the full name
//             const fullAlias = status.alias;
//             const displayAlias = fullAlias.length > 50 ? fullAlias.substring(0, 47) + '...' : fullAlias;

//             const row = document.createElement('tr');
//             row.className = `transition-colors duration-200 hover:bg-gray-700`;
//             row.innerHTML = `
//                 <td class="px-6 py-4 whitespace-nowrap overflow-hidden">
//                     <div class="flex items-center" title="${fullAlias}">
//                         <div class="h-2.5 w-2.5 rounded-full ${statusCircleClass} mr-2"></div>
//                         <span class="font-medium text-lg text-white truncate-text">${displayAlias}</span>
//                     </div>
//                 </td>
//                 <td class="px-6 py-4">
//                     <span class="text-gray-400 font-mono text-sm break-all">${status.url}</span>
//                 </td>
//                 <td class="px-6 py-4 whitespace-nowrap">
//                     <span class="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${statusColorClass} text-white">
//                         ${status.status_code || 'N/A'} - ${statusText}
//                     </span>
//                 </td>
//                 <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
//                     ${status.response_time_ms ? `${status.response_time_ms.toFixed(2)} ms` : 'N/A'}
//                 </td>
//                 <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                     ${status.checked_at ? new Date(status.checked_at).toLocaleString() : 'N/A'}
//                 </td>
//             `;
//             tableBody.appendChild(row);
//         });
//     }

//     // --- Pagination Event Listeners ---
//     prevPageBtn.addEventListener('click', () => {
//         if (currentPage > 1) {
//             currentPage--;
//             fetchStatus();
//         }
//     });

//     nextPageBtn.addEventListener('click', () => {
//         if (currentPage < numPages) {
//             currentPage++;
//             fetchStatus();
//         }
//     });

//     /**
//      * Fetches the current polling interval from the backend and updates the UI.
//      */
//     async function fetchInterval() {
//         try {
//             const response = await fetch(configApiUrl);
//             const data = await response.json();
//             pollInterval = data.check_interval_seconds * 1000;
//             intervalInput.value = data.check_interval_seconds;
//             startPolling();
//         } catch (error) {
//             console.error('Failed to fetch polling interval:', error);
//         }
//     }

//     /**
//      * Handles the sitemap crawl form submission.
//      */
//     if (sitemapForm) {
//         sitemapForm.addEventListener('submit', async function(e) {
//             console.log('Sitemap form submission event detected.');
            
//             e.preventDefault();
//             const sitemapUrl = sitemapUrlInput.value;
//             if (!sitemapUrl) {
//                 sitemapMessage.textContent = 'Please enter a sitemap URL.';
//                 sitemapMessage.className = 'mt-4 text-sm text-red-400';
//                 return;
//             }

//             sitemapMessage.textContent = 'Scheduling crawl... Please wait.';
//             sitemapMessage.className = 'mt-4 text-sm text-yellow-400';
//             if (sitemapButton) sitemapButton.disabled = true;

//             try {
//                 const response = await fetch(sitemapCrawlApiUrl, {
//                     method: 'POST',
//                     headers: {'Content-Type': 'application/json', 'X-CSRFToken': getCookie('csrftoken')},
//                     body: JSON.stringify({ sitemap_url: sitemapUrl })
//                 });
//                 const data = await response.json();
//                 if (response.ok) {
//                     sitemapMessage.textContent = 'Crawl task scheduled! New URLs will appear shortly.';
//                     sitemapMessage.className = 'mt-4 text-sm text-emerald-400';
//                     sitemapUrlInput.value = '';
//                     currentPage = 1; // Go to the first page after adding new URLs
//                     fetchStatus();
//                 } else {
//                     sitemapMessage.textContent = `Error: ${data.error}`;
//                     sitemapMessage.className = 'mt-4 text-sm text-red-400';
//                 }
//             } catch (error) {
//                 console.error('Sitemap fetch request failed:', error);
//                 sitemapMessage.textContent = `An unexpected error occurred: ${error}`;
//                 sitemapMessage.className = 'mt-4 text-sm text-red-400';
//             } finally {
//                 if (sitemapButton) sitemapButton.disabled = false;
//             }
//         });
//     } else {
//         console.error('Sitemap form element with ID "sitemap-form" not found.');
//     }

//     /**
//      * Handles the polling interval form submission.
//      */
//     if (intervalForm) {
//         intervalForm.addEventListener('submit', async function(e) {
//             e.preventDefault();
//             const newInterval = parseInt(intervalInput.value, 10);
//             if (isNaN(newInterval) || newInterval < 5) {
//                 intervalMessage.textContent = 'Interval must be a number of 5 or greater.';
//                 intervalMessage.className = 'mt-4 text-sm text-red-400';
//                 return;
//             }

//             intervalMessage.textContent = 'Saving new interval...';
//             intervalMessage.className = 'mt-4 text-sm text-yellow-400';
//             if (intervalButton) intervalButton.disabled = true;

//             try {
//                 const response = await fetch(configApiUrl, {
//                     method: 'POST',
//                     headers: {'Content-Type': 'application/json', 'X-CSRFToken': getCookie('csrftoken')},
//                     body: JSON.stringify({ interval: newInterval })
//                 });
//                 const data = await response.json();
//                 if (response.ok) {
//                     pollInterval = data.new_interval * 1000;
//                     startPolling(); // Restart polling with the new interval
//                     intervalMessage.textContent = `Interval updated to ${data.new_interval} seconds!`;
//                     intervalMessage.className = 'mt-4 text-sm text-emerald-400';
//                 } else {
//                     intervalMessage.textContent = `Error: ${data.error}`;
//                     intervalMessage.className = 'mt-4 text-sm text-red-400';
//                 }
//             } catch (error) {
//                 intervalMessage.textContent = `An unexpected error occurred: ${error}`;
//                 intervalMessage.className = 'mt-4 text-sm text-red-400';
//             } finally {
//                 if (intervalButton) intervalButton.disabled = false;
//             }
//         });
//     } else {
//         console.error('Interval form element with ID "interval-form" not found.');
//     }
    
//     /**
//      * Helper function to get CSRF token from cookies.
//      */
//     function getCookie(name) {
//         let cookieValue = null;
//         if (document.cookie && document.cookie !== '') {
//             const cookies = document.cookie.split(';');
//             for (let i = 0; i < cookies.length; i++) {
//                 const cookie = cookies[i].trim();
//                 if (cookie.startsWith(name + '=')) {
//                     cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
//                     break;
//                 }
//             }
//         }
//         return cookieValue;
//     }
    
//     // Initial fetch and start polling
//     fetchStatus();
//     fetchInterval();
// });




// // monitor/static/js/monitor.js
// document.addEventListener('DOMContentLoaded', function() {
//     const tableBody = document.getElementById('status-table-body');
//     const sitemapForm = document.getElementById('sitemap-form');
//     const sitemapUrlInput = document.getElementById('sitemap-url-input');
//     const sitemapDomainInput = document.getElementById('sitemap-domain-input');
//     const sitemapMessage = document.getElementById('sitemap-message');
//     const sitemapButton = sitemapForm ? sitemapForm.querySelector('button') : null;
    
//     const intervalForm = document.getElementById('interval-form');
//     const intervalInput = document.getElementById('interval-input');
//     const intervalMessage = document.getElementById('interval-message');
//     const intervalButton = intervalForm ? intervalForm.querySelector('button') : null;

//     const domainFilter = document.getElementById('domain-filter');
//     const prevPageBtn = document.getElementById('prev-page-btn');
//     const nextPageBtn = document.getElementById('next-page-btn');
//     const pageInfoSpan = document.getElementById('page-info');
    
//     const statusApiUrl = '/api/statuses/';
//     const configApiUrl = '/api/config/';
//     const sitemapCrawlApiUrl = '/api/sitemap-crawl/';
//     const domainsApiUrl = '/api/domains/';
    
//     let pollInterval = 30000; // Default to 30 seconds
//     let pollingTimerId = null;
//     let currentPage = 1;
//     let numPages = 1;
//     let selectedDomain = 'all';

//     /**
//      * Fetches the latest status data from the API.
//      */
//     async function fetchStatus() {
//         try {
//             const url = new URL(statusApiUrl, window.location.origin);
//             url.searchParams.append('page', currentPage);
//             url.searchParams.append('domain', selectedDomain);

//             const response = await fetch(url);
//             if (!response.ok) {
//                 throw new Error(`HTTP error! status: ${response.status}`);
//             }
//             const data = await response.json();
            
//             if (data && Array.isArray(data.results)) {
//                 updateDashboard(data.results);
//                 updatePagination(data);
//             } else {
//                 console.error('API response is missing "results" key or is not an array:', data);
//                 tableBody.innerHTML = `
//                     <tr>
//                         <td colspan="5" class="text-center text-red-400 p-4">
//                             Unexpected data format from server.
//                         </td>
//                     </tr>
//                 `;
//             }
//         } catch (error) {
//             console.error('Failed to fetch status data:', error);
//             tableBody.innerHTML = `
//                 <tr>
//                     <td colspan="5" class="text-center text-red-400 p-4">
//                         Failed to load data. Please check the server logs.
//                     </td>
//                 </tr>
//             `;
//         }
//     }

//     /**
//      * Fetches the list of domains and populates the filter dropdown.
//      */
//     async function fetchDomains() {
//         try {
//             const response = await fetch(domainsApiUrl);
//             if (!response.ok) {
//                 throw new Error(`HTTP error! status: ${response.status}`);
//             }
//             const domains = await response.json();
            
//             domainFilter.innerHTML = '<option value="all">All Domains</option>';
//             domains.forEach(domain => {
//                 const option = document.createElement('option');
//                 option.value = domain;
//                 option.textContent = domain;
//                 domainFilter.appendChild(option);
//             });
//         } catch (error) {
//             console.error('Failed to fetch domains:', error);
//         }
//     }

//     /**
//      * Updates the pagination controls based on the API response.
//      * @param {Object} data - The full response data with pagination info.
//      */
//     function updatePagination(data) {
//         currentPage = data.page_number;
//         numPages = data.num_pages;
//         pageInfoSpan.textContent = `Page ${currentPage} of ${numPages}`;
//         prevPageBtn.disabled = !data.has_previous;
//         nextPageBtn.disabled = !data.has_next;
//     }

//     /**
//      * Starts or restarts the polling timer with the current interval.
//      */
//     function startPolling() {
//         if (pollingTimerId) {
//             clearInterval(pollingTimerId);
//         }
//         pollingTimerId = setInterval(fetchStatus, pollInterval);
//         console.log(`Polling started with a new interval of ${pollInterval / 1000} seconds.`);
//     }

//     /**
//      * Updates the HTML table with the new status data.
//      * @param {Array} statuses - An array of status objects from the API.
//      */
//     function updateDashboard(statuses) {
//         tableBody.innerHTML = ''; // Clear existing rows
//         if (statuses.length === 0) {
//             tableBody.innerHTML = `
//                 <tr>
//                     <td colspan="5" class="text-center text-gray-400 p-4">
//                         No URLs configured for monitoring.
//                     </td>
//                 </tr>
//             `;
//             return;
//         }

//         statuses.forEach(status => {
//             const isUp = status.is_up;
//             const statusColorClass = isUp ? 'bg-emerald-500' : 'bg-red-500';
//             const statusText = isUp ? 'OK' : (status.status_code ? 'DOWN' : 'ERROR');
//             const statusCircleClass = isUp ? 'bg-emerald-500' : 'bg-red-500';
            
//             const fullAlias = status.alias;
//             const displayAlias = fullAlias.length > 50 ? fullAlias.substring(0, 47) + '...' : fullAlias;

//             const row = document.createElement('tr');
//             row.className = `transition-colors duration-200 hover:bg-gray-700`;
//             row.innerHTML = `
//                 <td class="px-6 py-4 whitespace-nowrap overflow-hidden">
//                     <div class="flex items-center" title="${fullAlias}">
//                         <div class="h-2.5 w-2.5 rounded-full ${statusCircleClass} mr-2"></div>
//                         <span class="font-medium text-lg text-white truncate-text">${displayAlias}</span>
//                     </div>
//                 </td>
//                 <td class="px-6 py-4">
//                     <span class="text-gray-400 font-mono text-sm break-all">${status.url}</span>
//                 </td>
//                 <td class="px-6 py-4 whitespace-nowrap">
//                     <span class="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${statusColorClass} text-white">
//                         ${status.status_code || 'N/A'} - ${statusText}
//                     </span>
//                 </td>
//                 <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
//                     ${status.response_time_ms ? `${status.response_time_ms.toFixed(2)} ms` : 'N/A'}
//                 </td>
//                 <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                     ${status.checked_at ? new Date(status.checked_at).toLocaleString() : 'N/A'}
//                 </td>
//             `;
//             tableBody.appendChild(row);
//         });
//     }

//     // --- Pagination Event Listeners ---
//     prevPageBtn.addEventListener('click', () => {
//         if (currentPage > 1) {
//             currentPage--;
//             fetchStatus();
//         }
//     });

//     nextPageBtn.addEventListener('click', () => {
//         if (currentPage < numPages) {
//             currentPage++;
//             fetchStatus();
//         }
//     });

//     // --- Domain Filter Event Listener ---
//     domainFilter.addEventListener('change', (e) => {
//         selectedDomain = e.target.value;
//         currentPage = 1;
//         fetchStatus();
//     });

//     /**
//      * Fetches the current polling interval from the backend and updates the UI.
//      */
//     async function fetchInterval() {
//         try {
//             const response = await fetch(configApiUrl);
//             const data = await response.json();
//             pollInterval = data.check_interval_seconds * 1000;
//             intervalInput.value = data.check_interval_seconds;
//             startPolling();
//         } catch (error) {
//             console.error('Failed to fetch polling interval:', error);
//         }
//     }

//     /**
//      * Handles the sitemap crawl form submission.
//      */
//     if (sitemapForm) {
//         sitemapForm.addEventListener('submit', async function(e) {
//             console.log('Sitemap form submission event detected.');
            
//             e.preventDefault();
//             const sitemapUrl = sitemapUrlInput.value;
//             const domain = sitemapDomainInput.value;

//             if (!sitemapUrl || !domain) {
//                 sitemapMessage.textContent = 'Please enter both a sitemap URL and a domain.';
//                 sitemapMessage.className = 'mt-4 text-sm text-red-400';
//                 return;
//             }

//             sitemapMessage.textContent = 'Scheduling crawl... Please wait.';
//             sitemapMessage.className = 'mt-4 text-sm text-yellow-400';
//             if (sitemapButton) sitemapButton.disabled = true;

//             try {
//                 const response = await fetch(sitemapCrawlApiUrl, {
//                     method: 'POST',
//                     headers: {'Content-Type': 'application/json', 'X-CSRFToken': getCookie('csrftoken')},
//                     body: JSON.stringify({ sitemap_url: sitemapUrl, domain: domain })
//                 });
//                 const data = await response.json();
//                 if (response.ok) {
//                     sitemapMessage.textContent = 'Crawl task scheduled! New URLs will appear shortly.';
//                     sitemapMessage.className = 'mt-4 text-sm text-emerald-400';
//                     sitemapUrlInput.value = '';
//                     sitemapDomainInput.value = '';
//                     currentPage = 1; // Go to the first page after adding new URLs
//                     fetchStatus();
//                     fetchDomains(); // Refresh domain list
//                 } else {
//                     sitemapMessage.textContent = `Error: ${data.error}`;
//                     sitemapMessage.className = 'mt-4 text-sm text-red-400';
//                 }
//             } catch (error) {
//                 console.error('Sitemap fetch request failed:', error);
//                 sitemapMessage.textContent = `An unexpected error occurred: ${error}`;
//                 sitemapMessage.className = 'mt-4 text-sm text-red-400';
//             } finally {
//                 if (sitemapButton) sitemapButton.disabled = false;
//             }
//         });
//     } else {
//         console.error('Sitemap form element with ID "sitemap-form" not found.');
//     }

//     /**
//      * Handles the polling interval form submission.
//      */
//     if (intervalForm) {
//         intervalForm.addEventListener('submit', async function(e) {
//             e.preventDefault();
//             const newInterval = parseInt(intervalInput.value, 10);
//             if (isNaN(newInterval) || newInterval < 5) {
//                 intervalMessage.textContent = 'Interval must be a number of 5 or greater.';
//                 intervalMessage.className = 'mt-4 text-sm text-red-400';
//                 return;
//             }

//             intervalMessage.textContent = 'Saving new interval...';
//             intervalMessage.className = 'mt-4 text-sm text-yellow-400';
//             if (intervalButton) intervalButton.disabled = true;

//             try {
//                 const response = await fetch(configApiUrl, {
//                     method: 'POST',
//                     headers: {'Content-Type': 'application/json', 'X-CSRFToken': getCookie('csrftoken')},
//                     body: JSON.stringify({ interval: newInterval })
//                 });
//                 const data = await response.json();
//                 if (response.ok) {
//                     pollInterval = data.new_interval * 1000;
//                     startPolling(); // Restart polling with the new interval
//                     intervalMessage.textContent = `Interval updated to ${data.new_interval} seconds!`;
//                     intervalMessage.className = 'mt-4 text-sm text-emerald-400';
//                 } else {
//                     intervalMessage.textContent = `Error: ${data.error}`;
//                     intervalMessage.className = 'mt-4 text-sm text-red-400';
//                 }
//             } catch (error) {
//                 intervalMessage.textContent = `An unexpected error occurred: ${error}`;
//                 intervalMessage.className = 'mt-4 text-sm text-red-400';
//             } finally {
//                 if (intervalButton) intervalButton.disabled = false;
//             }
//         });
//     } else {
//         console.error('Interval form element with ID "interval-form" not found.');
//     }
    
//     /**
//      * Helper function to get CSRF token from cookies.
//      */
//     function getCookie(name) {
//         let cookieValue = null;
//         if (document.cookie && document.cookie !== '') {
//             const cookies = document.cookie.split(';');
//             for (let i = 0; i < cookies.length; i++) {
//                 const cookie = cookies[i].trim();
//                 if (cookie.startsWith(name + '=')) {
//                     cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
//                     break;
//                 }
//             }
//         }
//         return cookieValue;
//     }
    
//     // Initial fetch and start polling
//     fetchStatus();
//     fetchInterval();
//     fetchDomains();
// });






// monitor/static/js/monitor.js
document.addEventListener('DOMContentLoaded', function() {
    const tableBody = document.getElementById('status-table-body');
    const sitemapForm = document.getElementById('sitemap-form');
    const sitemapUrlInput = document.getElementById('sitemap-url-input');
    const sitemapDomainInput = document.getElementById('sitemap-domain-input');
    const sitemapMessage = document.getElementById('sitemap-message');
    const sitemapButton = sitemapForm ? sitemapForm.querySelector('button') : null;
    
    const intervalForm = document.getElementById('interval-form');
    const intervalInput = document.getElementById('interval-input');
    const intervalMessage = document.getElementById('interval-message');
    const intervalButton = intervalForm ? intervalForm.querySelector('button') : null;

    const domainFilter = document.getElementById('domain-filter');
    const prevPageBtn = document.getElementById('prev-page-btn');
    const nextPageBtn = document.getElementById('next-page-btn');
    const pageInfoSpan = document.getElementById('page-info');
    
    const statusApiUrl = '/api/statuses/';
    const configApiUrl = '/api/config/';
    const sitemapCrawlApiUrl = '/api/sitemap-crawl/';
    const domainsApiUrl = '/api/domains/';
    
    let pollInterval = 30000; // Default to 30 seconds
    let pollingTimerId = null;
    let currentPage = 1;
    let numPages = 1;
    let selectedDomain = 'all';

    /**
     * Fetches the latest status data from the API.
     */
    async function fetchStatus() {
        try {
            const url = new URL(statusApiUrl, window.location.origin);
            url.searchParams.append('page', currentPage);
            url.searchParams.append('domain', selectedDomain);

            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            
            if (data && Array.isArray(data.results)) {
                updateDashboard(data.results);
                updatePagination(data);
            } else {
                console.error('API response is missing "results" key or is not an array:', data);
                tableBody.innerHTML = `
                    <tr>
                        <td colspan="7" class="text-center text-red-400 p-4">
                            Unexpected data format from server.
                        </td>
                    </tr>
                `;
            }
        } catch (error) {
            console.error('Failed to fetch status data:', error);
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center text-red-400 p-4">
                        Failed to load data. Please check the server logs.
                    </td>
                </tr>
            `;
        }
    }

    /**
     * Fetches the list of domains and populates the filter dropdown.
     */
    async function fetchDomains() {
        try {
            const response = await fetch(domainsApiUrl);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const domains = await response.json();
            
            domainFilter.innerHTML = '<option value="all">All Domains</option>';
            domains.forEach(domain => {
                const option = document.createElement('option');
                option.value = domain;
                option.textContent = domain;
                domainFilter.appendChild(option);
            });
        } catch (error) {
            console.error('Failed to fetch domains:', error);
        }
    }

    /**
     * Updates the pagination controls based on the API response.
     * @param {Object} data - The full response data with pagination info.
     */
    function updatePagination(data) {
        currentPage = data.page_number;
        numPages = data.num_pages;
        pageInfoSpan.textContent = `Page ${currentPage} of ${numPages}`;
        prevPageBtn.disabled = !data.has_previous;
        nextPageBtn.disabled = !data.has_next;
    }

    /**
     * Starts or restarts the polling timer with the current interval.
     */
    function startPolling() {
        if (pollingTimerId) {
            clearInterval(pollingTimerId);
        }
        pollingTimerId = setInterval(fetchStatus, pollInterval);
        console.log(`Polling started with a new interval of ${pollInterval / 1000} seconds.`);
    }

    /**
     * Updates the HTML table with the new status data.
     * @param {Array} statuses - An array of status objects from the API.
     */
    function updateDashboard(statuses) {
        tableBody.innerHTML = ''; // Clear existing rows
        if (statuses.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center text-gray-400 p-4">
                        No URLs configured for monitoring.
                    </td>
                </tr>
            `;
            return;
        }

        statuses.forEach(status => {
            const isUp = status.is_up;
            const statusColorClass = isUp ? 'bg-emerald-500' : 'bg-red-500';
            const statusText = isUp ? 'OK' : (status.status_code ? 'DOWN' : 'ERROR');
            const statusCircleClass = isUp ? 'bg-emerald-500' : 'bg-red-500';
            
            const fullAlias = status.alias;
            const displayAlias = fullAlias.length > 50 ? fullAlias.substring(0, 47) + '...' : fullAlias;

            // Prepare performance metrics for tooltip
            let metricsTooltipHtml = '';
            if (status.performance_metrics) {
                metricsTooltipHtml += '<div class="tooltiptext">';
                for (const key in status.performance_metrics) {
                    metricsTooltipHtml += `<div class="tooltip-metric"><span class="tooltip-metric-label">${key}:</span> <span class="tooltip-metric-value">${status.performance_metrics[key]}</span></div>`;
                }
                metricsTooltipHtml += '</div>';
            }

            const row = document.createElement('tr');
            row.className = `transition-colors duration-200 hover:bg-gray-700`;
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap overflow-hidden">
                    <div class="flex items-center" title="${fullAlias}">
                        <div class="h-2.5 w-2.5 rounded-full ${statusCircleClass} mr-2"></div>
                        <span class="font-medium text-lg text-white truncate-text">${displayAlias}</span>
                    </div>
                </td>
                <td class="px-6 py-4">
                    <span class="text-gray-400 font-mono text-sm break-all">${status.url}</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${statusColorClass} text-white">
                        ${status.status_code || 'N/A'} - ${statusText}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    <div class="tooltip">
                        ${status.page_score !== 'N/A' ? status.page_score : 'N/A'}
                        ${metricsTooltipHtml}
                    </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    ${status.response_time_ms ? `${status.response_time_ms.toFixed(2)} ms` : 'N/A'}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${status.checked_at ? new Date(status.checked_at).toLocaleString() : 'N/A'}
                </td>
            `;
            tableBody.appendChild(row);
        });
    }

    // --- Pagination Event Listeners ---
    prevPageBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            fetchStatus();
        }
    });

    nextPageBtn.addEventListener('click', () => {
        if (currentPage < numPages) {
            currentPage++;
            fetchStatus();
        }
    });

    // --- Domain Filter Event Listener ---
    domainFilter.addEventListener('change', (e) => {
        selectedDomain = e.target.value;
        currentPage = 1;
        fetchStatus();
    });

    /**
     * Fetches the current polling interval from the backend and updates the UI.
     */
    async function fetchInterval() {
        try {
            const response = await fetch(configApiUrl);
            const data = await response.json();
            pollInterval = data.check_interval_seconds * 1000;
            intervalInput.value = data.check_interval_seconds;
            startPolling();
        } catch (error) {
            console.error('Failed to fetch polling interval:', error);
        }
    }

    /**
     * Handles the sitemap crawl form submission.
     */
    if (sitemapForm) {
        sitemapForm.addEventListener('submit', async function(e) {
            console.log('Sitemap form submission event detected.');
            
            e.preventDefault();
            const sitemapUrl = sitemapUrlInput.value;
            const domain = sitemapDomainInput.value;

            if (!sitemapUrl || !domain) {
                sitemapMessage.textContent = 'Please enter both a sitemap URL and a domain.';
                sitemapMessage.className = 'mt-4 text-sm text-red-400';
                return;
            }

            sitemapMessage.textContent = 'Scheduling crawl... Please wait.';
            sitemapMessage.className = 'mt-4 text-sm text-yellow-400';
            if (sitemapButton) sitemapButton.disabled = true;

            try {
                const response = await fetch(sitemapCrawlApiUrl, {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json', 'X-CSRFToken': getCookie('csrftoken')},
                    body: JSON.stringify({ sitemap_url: sitemapUrl, domain: domain })
                });
                const data = await response.json();
                if (response.ok) {
                    sitemapMessage.textContent = 'Crawl task scheduled! New URLs will appear shortly.';
                    sitemapMessage.className = 'mt-4 text-sm text-emerald-400';
                    sitemapUrlInput.value = '';
                    sitemapDomainInput.value = '';
                    currentPage = 1; // Go to the first page after adding new URLs
                    fetchStatus();
                    fetchDomains(); // Refresh domain list
                } else {
                    sitemapMessage.textContent = `Error: ${data.error}`;
                    sitemapMessage.className = 'mt-4 text-sm text-red-400';
                }
            } catch (error) {
                console.error('Sitemap fetch request failed:', error);
                sitemapMessage.textContent = `An unexpected error occurred: ${error}`;
                sitemapMessage.className = 'mt-4 text-sm text-red-400';
            } finally {
                if (sitemapButton) sitemapButton.disabled = false;
            }
        });
    } else {
        console.error('Sitemap form element with ID "sitemap-form" not found.');
    }

    /**
     * Handles the polling interval form submission.
     */
    if (intervalForm) {
        intervalForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const newInterval = parseInt(intervalInput.value, 10);
            if (isNaN(newInterval) || newInterval < 5) {
                intervalMessage.textContent = 'Interval must be a number of 5 or greater.';
                intervalMessage.className = 'mt-4 text-sm text-red-400';
                return;
            }

            intervalMessage.textContent = 'Saving new interval...';
            intervalMessage.className = 'mt-4 text-sm text-yellow-400';
            if (intervalButton) intervalButton.disabled = true;

            try {
                const response = await fetch(configApiUrl, {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json', 'X-CSRFToken': getCookie('csrftoken')},
                    body: JSON.stringify({ interval: newInterval })
                });
                const data = await response.json();
                if (response.ok) {
                    pollInterval = data.new_interval * 1000;
                    startPolling(); // Restart polling with the new interval
                    intervalMessage.textContent = `Interval updated to ${data.new_interval} seconds!`;
                    intervalMessage.className = 'mt-4 text-sm text-emerald-400';
                } else {
                    intervalMessage.textContent = `Error: ${data.error}`;
                    intervalMessage.className = 'mt-4 text-sm text-red-400';
                }
            } catch (error) {
                intervalMessage.textContent = `An unexpected error occurred: ${error}`;
                intervalMessage.className = 'mt-4 text-sm text-red-400';
            } finally {
                if (intervalButton) intervalButton.disabled = false;
            }
        });
    } else {
        console.error('Interval form element with ID "interval-form" not found.');
    }
    
    /**
     * Helper function to get CSRF token from cookies.
     */
    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.startsWith(name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }
    
    // Initial fetch and start polling
    fetchStatus();
    fetchInterval();
    fetchDomains();
});
