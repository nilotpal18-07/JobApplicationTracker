// Job Application Tracker — starter app.js

(function () {
  'use strict';
  
  function escapeHtml(text) {
    if (text == null) return '';
    var div = document.createElement('div');
    div.textContent = String(text);
    return div.innerHTML;
  }

  function formatDate(value) {
    if (value == null) return '';
    var d = new Date(value);
    return isNaN(d.getTime()) ? value : d.toLocaleDateString();
  }

  // Load job applications from API and render table on page load
  console.log('Loading job applications...');
  const applicationsContainer = document.getElementById('job-applications-container');
  if (applicationsContainer) {
    console.log('Found applications container, making API call...');
    fetch('/api/jobapplications')
      .then(function (res) {
        if (!res.ok) {
          return res.json().then(function (err) {
            return Promise.reject(new Error(err.error || 'Failed to load applications: ' + res.status));
          }).catch(function () {
            return Promise.reject(new Error('Failed to load applications: ' + res.status));
          });
        }
        return res.json();
      })
      .then(function (data) {
        console.log('Received data:', data);
        if (!data || data.length === 0) {
          applicationsContainer.innerHTML = '<p class="applications-empty">No applications yet.</p>';
          return;
        }
        var table = '<table class="applications-table"><thead><tr>' +
          '<th>Id</th><th>Company</th><th>Role</th><th>Status</th><th>Applied at</th><th>Notes</th><th>Created at</th><th>Actions</th>' +
          '</tr></thead><tbody>';
        for (var i = 0; i < data.length; i++) {
          var row = data[i];
          table += '<tr data-id="' + escapeHtml(row.id) + '">' +
            '<td>' + escapeHtml(row.id) + '</td>' +
            '<td>' + escapeHtml(row.company) + '</td>' +
            '<td>' + escapeHtml(row.role) + '</td>' +
            '<td>' + escapeHtml(row.status) + '</td>' +
            '<td>' + escapeHtml(formatDate(row.appliedAt)) + '</td>' +
            '<td>' + escapeHtml(row.notes != null ? row.notes : '') + '</td>' +
            '<td>' + escapeHtml(formatDate(row.createdAt)) + '</td>' +
            '<td class="actions-cell">' +
            '<button class="btn-edit" data-id="' + escapeHtml(row.id) + '" title="Edit">Edit</button> ' +
            '<button class="btn-delete" data-id="' + escapeHtml(row.id) + '" title="Delete">Delete</button>' +
            '</td>' +
            '</tr>';
        }
        table += '</tbody></table>';
        applicationsContainer.innerHTML = table;
        
        // Attach event listeners to Edit and Delete buttons
        attachTableEventListeners();
        
        // Update stats dashboard and analytics
        updateStatsDashboard(data);
        if (typeof updateAnalytics === 'function') {
          updateAnalytics(data);
        }
        
        console.log('Table rendered successfully');
      })
      .catch(function (err) {
        console.error('Error loading applications:', err);
        var errorMsg = err.message || 'Could not load applications.';
        applicationsContainer.innerHTML = '<p class="applications-error"><strong>Error:</strong> ' + escapeHtml(errorMsg) + '<br><small>Make sure the database table exists (run Scripts/CreateTableAndSeed.sql) and the app is running.</small></p>';
      });
  } else {
    console.error('Could not find job-applications-container element');
  }

  function attachTableEventListeners() {
    // Edit buttons
    var editButtons = document.querySelectorAll('.btn-edit');
    for (var i = 0; i < editButtons.length; i++) {
      editButtons[i].addEventListener('click', function(e) {
        var id = parseInt(e.target.getAttribute('data-id'));
        openEditModal(id);
      });
    }
    
    // Delete buttons
    var deleteButtons = document.querySelectorAll('.btn-delete');
    for (var i = 0; i < deleteButtons.length; i++) {
      deleteButtons[i].addEventListener('click', function(e) {
        var id = parseInt(e.target.getAttribute('data-id'));
        deleteApplication(id);
      });
    }
  }

  function openEditModal(id) {
    // Fetch the current data for this application
    fetch('/api/jobapplications/' + id)
      .then(function(res) {
        if (!res.ok) {
          alert('Failed to load application data.');
          return Promise.reject(new Error('Failed to load'));
        }
        return res.json();
      })
      .then(function(data) {
        showEditModal(data);
      })
      .catch(function(err) {
        console.error('Error loading application:', err);
      });
  }

  function showEditModal(data) {
    // Create modal overlay
    var modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'edit-modal';
    modal.innerHTML = 
      '<div class="modal-content">' +
      '<h3>Edit Job Application</h3>' +
      '<form id="edit-form">' +
      '<div class="form-group">' +
      '<label>Company:</label>' +
      '<input type="text" id="edit-company" value="' + escapeHtml(data.company) + '" required>' +
      '</div>' +
      '<div class="form-group">' +
      '<label>Role:</label>' +
      '<input type="text" id="edit-role" value="' + escapeHtml(data.role) + '" required>' +
      '</div>' +
      '<div class="form-group">' +
      '<label>Status:</label>' +
      '<select id="edit-status" required>' +
      '<option value="Applied"' + (data.status === 'Applied' ? ' selected' : '') + '>Applied</option>' +
      '<option value="Interview"' + (data.status === 'Interview' ? ' selected' : '') + '>Interview</option>' +
      '<option value="Offered"' + (data.status === 'Offered' ? ' selected' : '') + '>Offered</option>' +
      '<option value="Rejected"' + (data.status === 'Rejected' ? ' selected' : '') + '>Rejected</option>' +
      '</select>' +
      '</div>' +
      '<div class="form-group">' +
      '<label>Applied At:</label>' +
      '<input type="date" id="edit-appliedAt" value="' + formatDateForInput(data.appliedAt) + '" required>' +
      '</div>' +
      '<div class="form-group">' +
      '<label>Notes:</label>' +
      '<textarea id="edit-notes" rows="3">' + escapeHtml(data.notes || '') + '</textarea>' +
      '</div>' +
      '<div class="form-actions">' +
      '<button type="submit" class="btn btn-primary">Save</button>' +
      '<button type="button" class="btn btn-secondary" id="cancel-edit">Cancel</button>' +
      '</div>' +
      '</form>' +
      '</div>';
    
    document.body.appendChild(modal);
    
    // Close on cancel
    document.getElementById('cancel-edit').addEventListener('click', function() {
      document.body.removeChild(modal);
    });
    
    // Close on overlay click
    modal.addEventListener('click', function(e) {
      if (e.target === modal) {
        document.body.removeChild(modal);
      }
    });
    
    // Handle form submission
    document.getElementById('edit-form').addEventListener('submit', function(e) {
      e.preventDefault();
      saveApplication(data.id);
    });
  }

  function formatDateForInput(value) {
    if (value == null) return '';
    var d = new Date(value);
    if (isNaN(d.getTime())) return '';
    var year = d.getFullYear();
    var month = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  function showAddModal() {
    // Create modal overlay
    var modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'add-modal';
    var today = new Date().toISOString().split('T')[0];
    modal.innerHTML = 
      '<div class="modal-content">' +
      '<h3>Add New Job Application</h3>' +
      '<form id="add-form">' +
      '<div class="form-group">' +
      '<label>Company:</label>' +
      '<input type="text" id="add-company" required>' +
      '</div>' +
      '<div class="form-group">' +
      '<label>Role:</label>' +
      '<input type="text" id="add-role" required>' +
      '</div>' +
      '<div class="form-group">' +
      '<label>Status:</label>' +
      '<select id="add-status" required>' +
      '<option value="Applied" selected>Applied</option>' +
      '<option value="Interview">Interview</option>' +
      '<option value="Offered">Offered</option>' +
      '<option value="Rejected">Rejected</option>' +
      '</select>' +
      '</div>' +
      '<div class="form-group">' +
      '<label>Applied At:</label>' +
      '<input type="date" id="add-appliedAt" value="' + today + '" required>' +
      '</div>' +
      '<div class="form-group">' +
      '<label>Notes:</label>' +
      '<textarea id="add-notes" rows="3"></textarea>' +
      '</div>' +
      '<div class="form-actions">' +
      '<button type="submit" class="btn btn-primary">Add Application</button>' +
      '<button type="button" class="btn btn-secondary" id="cancel-add">Cancel</button>' +
      '</div>' +
      '</form>' +
      '</div>';
    
    document.body.appendChild(modal);
    
    // Close on cancel
    document.getElementById('cancel-add').addEventListener('click', function() {
      document.body.removeChild(modal);
    });
    
    // Close on overlay click
    modal.addEventListener('click', function(e) {
      if (e.target === modal) {
        document.body.removeChild(modal);
      }
    });
    
    // Handle form submission
    document.getElementById('add-form').addEventListener('submit', function(e) {
      e.preventDefault();
      addApplication();
    });
  }

  function addApplication() {
    var company = document.getElementById('add-company').value.trim();
    var role = document.getElementById('add-role').value.trim();
    var status = document.getElementById('add-status').value;
    var appliedAt = document.getElementById('add-appliedAt').value;
    var notes = document.getElementById('add-notes').value.trim();
    
    if (!company || !role || !status || !appliedAt) {
      alert('Please fill in all required fields.');
      return;
    }
    
    var data = {
      company: company,
      role: role,
      status: status,
      appliedAt: appliedAt,
      notes: notes || null
    };
    
    fetch('/api/jobapplications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
    .then(function(res) {
      if (!res.ok) {
        return res.json().then(function(err) {
          return Promise.reject(new Error(err.error || 'Failed to add application'));
        });
      }
      return res.json();
    })
    .then(function() {
      // Close modal
      var modal = document.getElementById('add-modal');
      if (modal) {
        document.body.removeChild(modal);
      }
      // Reload table
      reloadApplicationsTable();
    })
    .catch(function(err) {
      alert('Error: ' + err.message);
      console.error('Error adding application:', err);
    });
  }

  function saveApplication(id) {
    var company = document.getElementById('edit-company').value.trim();
    var role = document.getElementById('edit-role').value.trim();
    var status = document.getElementById('edit-status').value;
    var appliedAt = document.getElementById('edit-appliedAt').value;
    var notes = document.getElementById('edit-notes').value.trim();
    
    if (!company || !role || !status || !appliedAt) {
      alert('Please fill in all required fields.');
      return;
    }
    
    var data = {
      company: company,
      role: role,
      status: status,
      appliedAt: appliedAt,
      notes: notes || null
    };
    
    fetch('/api/jobapplications/' + id, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
    .then(function(res) {
      if (!res.ok) {
        return res.json().then(function(err) {
          return Promise.reject(new Error(err.error || 'Failed to update application'));
        });
      }
      return res;
    })
    .then(function() {
      // Close modal
      var modal = document.getElementById('edit-modal');
      if (modal) {
        document.body.removeChild(modal);
      }
      // Reload table
      reloadApplicationsTable();
    })
    .catch(function(err) {
      alert('Error: ' + err.message);
      console.error('Error updating application:', err);
    });
  }

  function deleteApplication(id) {
    if (!confirm('Are you sure you want to delete this job application? This action cannot be undone.')) {
      return;
    }
    
    fetch('/api/jobapplications/' + id, {
      method: 'DELETE'
    })
    .then(function(res) {
      if (!res.ok) {
        return Promise.reject(new Error('Failed to delete application'));
      }
      return res;
    })
    .then(function() {
      // Reload table
      reloadApplicationsTable();
    })
    .catch(function(err) {
      alert('Error deleting application: ' + err.message);
      console.error('Error deleting application:', err);
    });
  }

  function reloadApplicationsTable() {
    var container = document.getElementById('job-applications-container');
    if (!container) return;
    
    container.innerHTML = '<p class="applications-loading">Loading…</p>';
    
    fetch('/api/jobapplications')
      .then(function (res) {
        if (!res.ok) {
          return res.json().then(function (err) {
            return Promise.reject(new Error(err.error || 'Failed to load applications: ' + res.status));
          }).catch(function () {
            return Promise.reject(new Error('Failed to load applications: ' + res.status));
          });
        }
        return res.json();
      })
      .then(function (data) {
        if (!data || data.length === 0) {
          container.innerHTML = '<p class="applications-empty">No applications yet.</p>';
          return;
        }
        var table = '<table class="applications-table"><thead><tr>' +
          '<th>Id</th><th>Company</th><th>Role</th><th>Status</th><th>Applied at</th><th>Notes</th><th>Created at</th><th>Actions</th>' +
          '</tr></thead><tbody>';
        for (var i = 0; i < data.length; i++) {
          var row = data[i];
          table += '<tr data-id="' + escapeHtml(row.id) + '">' +
            '<td>' + escapeHtml(row.id) + '</td>' +
            '<td>' + escapeHtml(row.company) + '</td>' +
            '<td>' + escapeHtml(row.role) + '</td>' +
            '<td>' + escapeHtml(row.status) + '</td>' +
            '<td>' + escapeHtml(formatDate(row.appliedAt)) + '</td>' +
            '<td>' + escapeHtml(row.notes != null ? row.notes : '') + '</td>' +
            '<td>' + escapeHtml(formatDate(row.createdAt)) + '</td>' +
            '<td class="actions-cell">' +
            '<button class="btn-edit" data-id="' + escapeHtml(row.id) + '" title="Edit">Edit</button> ' +
            '<button class="btn-delete" data-id="' + escapeHtml(row.id) + '" title="Delete">Delete</button>' +
            '</td>' +
            '</tr>';
        }
        table += '</tbody></table>';
        container.innerHTML = table;
        attachTableEventListeners();
        
        // Update stats dashboard and analytics
        updateStatsDashboard(data);
      })
      .catch(function (err) {
        console.error('Error reloading applications:', err);
        container.innerHTML = '<p class="applications-error"><strong>Error:</strong> ' + escapeHtml(err.message) + '</p>';
      });
  }

  // Navbar tab switching
  var navLinks = document.querySelectorAll('.nav-link[data-section]');
  for (var i = 0; i < navLinks.length; i++) {
    navLinks[i].addEventListener('click', function(e) {
      e.preventDefault();
      var section = e.target.getAttribute('data-section');
      
      // Update active nav link
      var allNavLinks = document.querySelectorAll('.nav-link');
      for (var j = 0; j < allNavLinks.length; j++) {
        allNavLinks[j].classList.remove('active');
      }
      e.target.classList.add('active');
      
      // Show/hide sections
      var allSections = document.querySelectorAll('.content-section');
      for (var k = 0; k < allSections.length; k++) {
        allSections[k].classList.remove('active');
      }
      var targetSection = document.getElementById(section + '-section');
      if (targetSection) {
        targetSection.classList.add('active');
      }
    });
  }

  // Add new application button
  var addBtn = document.getElementById('add-application-btn');
  if (addBtn) {
    addBtn.addEventListener('click', function() {
      showAddModal();
    });
  }

  function updateStatsDashboard(data) {
    var statsGrid = document.getElementById('stats-grid');
    if (!statsGrid || !data || data.length === 0) {
      if (statsGrid) statsGrid.innerHTML = '<p class="applications-empty">No applications to analyze.</p>';
      return;
    }
    
    // Calculate statistics
    var total = data.length;
    var byStatus = {
      Applied: 0,
      Interview: 0,
      Offered: 0,
      Rejected: 0
    };
    
    for (var i = 0; i < data.length; i++) {
      var status = data[i].status;
      if (byStatus.hasOwnProperty(status)) {
        byStatus[status]++;
      }
    }
    
    var successRate = total > 0 ? Math.round((byStatus.Offered / total) * 100) : 0;
    var responseRate = total > 0 ? Math.round(((byStatus.Interview + byStatus.Offered) / total) * 100) : 0;
    
    // Find most recent application
    var mostRecent = null;
    if (data.length > 0) {
      mostRecent = data[0];
      for (var j = 1; j < data.length; j++) {
        var date1 = new Date(data[j].appliedAt);
        var date2 = new Date(mostRecent.appliedAt);
        if (date1 > date2) {
          mostRecent = data[j];
        }
      }
    }
    
    statsGrid.innerHTML =
      '<div class="stat-card">' +
      '<div class="stat-value">' + total + '</div>' +
      '<div class="stat-label">Total Applications</div>' +
      '</div>' +
      '<div class="stat-card">' +
      '<div class="stat-value">' + byStatus.Applied + '</div>' +
      '<div class="stat-label">Applied</div>' +
      '</div>' +
      '<div class="stat-card">' +
      '<div class="stat-value">' + byStatus.Interview + '</div>' +
      '<div class="stat-label">In Interview</div>' +
      '</div>' +
      '<div class="stat-card">' +
      '<div class="stat-value">' + byStatus.Offered + '</div>' +
      '<div class="stat-label">Offers Received</div>' +
      '</div>' +
      '<div class="stat-card">' +
      '<div class="stat-value">' + successRate + '%</div>' +
      '<div class="stat-label">Success Rate</div>' +
      '</div>' +
      '<div class="stat-card">' +
      '<div class="stat-value">' + responseRate + '%</div>' +
      '<div class="stat-label">Response Rate</div>' +
      '</div>';
  }

  // Chart instance storage
  var analyticsChartInstance = null;

  // Update analytics section with same stats
  function updateAnalytics(data) {
    var analyticsGrid = document.getElementById('analytics-grid');
    if (!analyticsGrid || !data || data.length === 0) {
      if (analyticsGrid) analyticsGrid.innerHTML = '<p class="applications-empty">No applications to analyze.</p>';
      return;
    }
    
    var total = data.length;
    var byStatus = {
      Applied: 0,
      Interview: 0,
      Offered: 0,
      Rejected: 0
    };
    
    for (var i = 0; i < data.length; i++) {
      var status = data[i].status;
      if (byStatus.hasOwnProperty(status)) {
        byStatus[status]++;
      }
    }
    
    var successRate = total > 0 ? Math.round((byStatus.Offered / total) * 100) : 0;
    var responseRate = total > 0 ? Math.round(((byStatus.Interview + byStatus.Offered) / total) * 100) : 0;
    var rejectionRate = total > 0 ? Math.round((byStatus.Rejected / total) * 100) : 0;
    
    analyticsGrid.innerHTML =
      '<div class="stat-card">' +
      '<div class="stat-value">' + total + '</div>' +
      '<div class="stat-label">Total Applications</div>' +
      '</div>' +
      '<div class="stat-card">' +
      '<div class="stat-value">' + byStatus.Applied + '</div>' +
      '<div class="stat-label">Pending Applications</div>' +
      '</div>' +
      '<div class="stat-card">' +
      '<div class="stat-value">' + byStatus.Interview + '</div>' +
      '<div class="stat-label">Active Interviews</div>' +
      '</div>' +
      '<div class="stat-card">' +
      '<div class="stat-value">' + byStatus.Offered + '</div>' +
      '<div class="stat-label">Offers Received</div>' +
      '</div>' +
      '<div class="stat-card">' +
      '<div class="stat-value">' + byStatus.Rejected + '</div>' +
      '<div class="stat-label">Rejections</div>' +
      '</div>' +
      '<div class="stat-card">' +
      '<div class="stat-value">' + successRate + '%</div>' +
      '<div class="stat-label">Success Rate</div>' +
      '</div>' +
      '<div class="stat-card">' +
      '<div class="stat-value">' + responseRate + '%</div>' +
      '<div class="stat-label">Response Rate</div>' +
      '</div>' +
      '<div class="stat-card">' +
      '<div class="stat-value">' + rejectionRate + '%</div>' +
      '<div class="stat-label">Rejection Rate</div>' +
      '</div>';
    
    // Create/update chart
    updateAnalyticsChart(byStatus, successRate, responseRate, rejectionRate);
  }

  function updateAnalyticsChart(byStatus, successRate, responseRate, rejectionRate) {
    // Destroy existing chart if it exists
    if (analyticsChartInstance) {
      analyticsChartInstance.destroy();
    }
    
    var chartCtx = document.getElementById('analyticsChart');
    if (!chartCtx) return;
    
    analyticsChartInstance = new Chart(chartCtx, {
      type: 'line',
      data: {
        labels: ['Applied', 'Interview', 'Offered', 'Rejected'],
        datasets: [{
          label: 'Number of Applications',
          data: [byStatus.Applied, byStatus.Interview, byStatus.Offered, byStatus.Rejected],
          borderColor: '#133265',
          backgroundColor: 'rgba(19, 50, 101, 0.1)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointRadius: 6,
          pointHoverRadius: 8,
          pointBackgroundColor: '#133265',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            display: true,
            position: 'top'
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return context.parsed.y + ' applications';
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1
            },
            title: {
              display: true,
              text: 'Number of Applications',
              color: '#133265',
              font: {
                weight: 'bold'
              }
            }
          },
          x: {
            title: {
              display: true,
              text: 'Application Status',
              color: '#133265',
              font: {
                weight: 'bold'
              }
            }
          }
        }
      }
    });
  }

  // Update analytics when data loads (called from table load)
  window.updateAnalytics = updateAnalytics;

  // Chat: conversation history for API
  var chatHistory = [];

  function appendChatMessage(role, content) {
    var log = document.getElementById('chat-log');
    if (!log) return;
    var div = document.createElement('div');
    div.className = 'chat-message chat-message--' + (role === 'user' ? 'user' : 'assistant');
    var label = document.createElement('div');
    label.className = 'chat-message-label';
    label.textContent = role === 'user' ? 'You' : 'Assistant';
    var body = document.createElement('div');
    body.className = 'chat-message-body';
    body.textContent = content;
    div.appendChild(label);
    div.appendChild(body);
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }

  function setChatLoading(loading) {
    var log = document.getElementById('chat-log');
    var submitBtn = document.getElementById('chat-submit');
    if (loading) {
      var thinking = document.createElement('div');
      thinking.className = 'chat-message chat-message--assistant chat-message--thinking';
      thinking.id = 'chat-thinking';
      thinking.innerHTML =
        '<div class="chat-message-label">Assistant</div>' +
        '<div class="chat-message-body chat-thinking-dots">' +
        '<span></span><span></span><span></span>' +
        '</div>';
      if (log) log.appendChild(thinking);
      log.scrollTop = log.scrollHeight;
    } else {
      var el = document.getElementById('chat-thinking');
      if (el) el.remove();
    }
    if (submitBtn) submitBtn.disabled = loading;
  }

  var chatSubmit = document.getElementById('chat-submit');
  var chatInput = document.getElementById('chat-input');
  if (chatSubmit && chatInput) {
    chatSubmit.addEventListener('click', sendChatMessage);
    chatInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendChatMessage();
      }
    });
  }

  function sendChatMessage() {
    var input = document.getElementById('chat-input');
    if (!input) return;
    var message = input.value.trim();
    if (!message) return;

    appendChatMessage('user', message);
    chatHistory.push({ role: 'user', content: message });
    input.value = '';
    setChatLoading(true);

    fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: message, history: chatHistory.slice(0, -1) })
    })
      .then(function(res) {
        return res.json().then(function(data) {
          if (!res.ok) {
            return Promise.reject(new Error(data.error || 'Failed to get reply'));
          }
          return data;
        });
      })
      .then(function(data) {
        if (data.success && data.reply) {
          appendChatMessage('assistant', data.reply);
          chatHistory.push({ role: 'assistant', content: data.reply });
        } else {
          appendChatMessage('assistant', 'Sorry, I could not generate a reply.');
        }
      })
      .catch(function(err) {
        appendChatMessage('assistant', 'Error: ' + (err.message || 'Could not reach the assistant.'));
      })
      .finally(function() {
        setChatLoading(false);
      });
  }
})();
