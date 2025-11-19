// Content script to extract job data from various job posting websites
// This script runs on all pages and extracts job information

(function() {
  'use strict';

  // Function to extract job data from current page
  function extractJobData() {
    const jobData = {
      companyName: '',
      jobTitle: '',
      jobDescription: '',
      location: '',
      salary: '',
      jobUrl: window.location.href
    };

    // Common selectors for different job sites
    const selectors = {
      // LinkedIn
      linkedin: {
        company: ['[data-test-id="job-poster"]', '.jobs-details-top-card__company-name', '.jobs-company__box'],
        title: ['h1.jobs-details-top-card__job-title', 'h1[data-test-id="job-title"]'],
        description: ['.jobs-description__text', '.jobs-box__html-content', '[data-test-id="job-details"]'],
        location: ['.jobs-details-top-card__bullet', '.jobs-unified-top-card__primary-description-without-tagline'],
        salary: ['.jobs-unified-top-card__job-insight', '[data-test-id="job-salary"]']
      },
      // Indeed
      indeed: {
        company: ['[data-testid="job-poster"]', '.jobsearch-InlineCompanyRating', 'a[data-testid="job-poster"]'],
        title: ['h1[data-testid="job-title"]', 'h1.jobsearch-JobInfoHeader-title'],
        description: ['#jobDescriptionText', '[data-testid="job-description"]'],
        location: ['[data-testid="job-location"]', '.jobsearch-JobInfoHeader-subtitle'],
        salary: ['[data-testid="job-salary"]', '.jobsearch-JobInfoHeader-subtitle']
      },
      // Glassdoor
      glassdoor: {
        company: ['.employerName', '.jobHeader .employerName'],
        title: ['h1[data-test="job-title"]', '.jobTitle'],
        description: ['#JobDescContainer', '.jobDescriptionContent'],
        location: ['.jobInfoItem', '.location'],
        salary: ['.salaryText', '.jobInfoItem']
      },
      // Generic fallback selectors
      generic: {
        company: ['[class*="company"]', '[id*="company"]', '[data-company]', 'h2', 'h3'],
        title: ['h1', '[class*="title"]', '[id*="title"]', '[data-title]'],
        description: ['[class*="description"]', '[id*="description"]', '[class*="job-desc"]', 'main', 'article'],
        location: ['[class*="location"]', '[id*="location"]', '[data-location]'],
        salary: ['[class*="salary"]', '[id*="salary"]', '[data-salary]']
      }
    };

    // Determine which site we're on
    const hostname = window.location.hostname.toLowerCase();
    let siteType = 'generic';
    
    if (hostname.includes('linkedin.com')) {
      siteType = 'linkedin';
    } else if (hostname.includes('indeed.com')) {
      siteType = 'indeed';
    } else if (hostname.includes('glassdoor.com')) {
      siteType = 'glassdoor';
    }

    const siteSelectors = selectors[siteType] || selectors.generic;

    // Extract company name
    for (const selector of siteSelectors.company) {
      const element = document.querySelector(selector);
      if (element) {
        jobData.companyName = element.textContent.trim();
        break;
      }
    }

    // Extract job title
    for (const selector of siteSelectors.title) {
      const element = document.querySelector(selector);
      if (element) {
        jobData.jobTitle = element.textContent.trim();
        break;
      }
    }

    // Extract job description
    for (const selector of siteSelectors.description) {
      const element = document.querySelector(selector);
      if (element) {
        jobData.jobDescription = element.textContent.trim() || element.innerText.trim();
        // Limit description length
        if (jobData.jobDescription.length > 5000) {
          jobData.jobDescription = jobData.jobDescription.substring(0, 5000) + '...';
        }
        break;
      }
    }

    // Extract location
    for (const selector of siteSelectors.location) {
      const element = document.querySelector(selector);
      if (element) {
        const text = element.textContent.trim();
        // Filter out salary info from location
        if (!text.toLowerCase().includes('$') && !text.toLowerCase().includes('salary')) {
          jobData.location = text;
          break;
        }
      }
    }

    // Extract salary
    for (const selector of siteSelectors.salary) {
      const element = document.querySelector(selector);
      if (element) {
        const text = element.textContent.trim();
        if (text.toLowerCase().includes('$') || text.toLowerCase().includes('salary')) {
          jobData.salary = text;
          break;
        }
      }
    }

    // Fallback: Try to get meta tags
    if (!jobData.companyName) {
      const metaCompany = document.querySelector('meta[property="og:site_name"]') || 
                          document.querySelector('meta[name="company"]');
      if (metaCompany) {
        jobData.companyName = metaCompany.content || metaCompany.getAttribute('content');
      }
    }

    if (!jobData.jobTitle) {
      const metaTitle = document.querySelector('meta[property="og:title"]') || 
                       document.querySelector('title');
      if (metaTitle) {
        jobData.jobTitle = metaTitle.content || metaTitle.textContent;
      }
    }

    return jobData;
  }

  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'extractJobData') {
      const jobData = extractJobData();
      sendResponse({ success: true, data: jobData });
      return true; // Keep channel open for async response
    }
  });

  // Store extracted data in page context for easy access
  window.extractJobData = extractJobData;
})();

