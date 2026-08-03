/**
 * NCEAC Course Description Form Export Utility
 * Generates a PDF matching NCEAC.FORM.001-D format
 */

import html2pdf from 'html2pdf.js';

/**
 * Generate the NCEAC Course Description Form HTML
 */
export const generateNCEACFormHTML = ({
  courseName = '',
  courseCode = '',
  creditHours = '3+0',
  prerequisites = 'Nil',
  instructor = '',
  domain = '',
  catalogDescription = '',
  textbook = 'Nil',
  referenceList = [],
  clos = [],
  syllabus = [],
  projects = [],
  institution = 'Sir Syed CASE Institute of Technology',
  programs = 'BSCS, ADCS',
  assessmentWeights = {
    assignments: '10%',
    quizzes: '10%',
    midterm: '30%',
    project: 'N/A',
    final: '50%'
  },
  labWork = 'Nil',
  programmingAssignments = 'Nil',
  classTime = { theory: '0.75', problemAnalysis: '1', solutionDesign: '1.25', socialEthical: '-' },
  oralWritten = 'Assignments & Quizzes',
  url = 'Nil'
}) => {

  // Build week-by-week lecture breakdown from syllabus modules
  // Distribute topics across 16 weeks (including mid-term at week 8)
  const buildWeekTable = () => {
    if (!syllabus || syllabus.length === 0) return '';
    
    const rows = [];
    let weekNum = 1;
    const totalWeeks = 15;
    const weeksPerModule = Math.floor(totalWeeks / syllabus.length);
    const midTermWeek = 8;
    let midTermInserted = false;

    for (let modIdx = 0; modIdx < syllabus.length; modIdx++) {
      const mod = syllabus[modIdx];
      const topicsInModule = mod.topics || [];
      const weeksForMod = modIdx === syllabus.length - 1
        ? totalWeeks - weekNum + 1
        : weeksPerModule;

      for (let t = 0; t < Math.max(weeksForMod, topicsInModule.length); t++) {
        if (!midTermInserted && weekNum > midTermWeek) {
          rows.push(`
            <tr style="background-color:#f5f5f5;">
              <td colspan="3" style="padding:6px 10px; font-weight:bold; text-align:center; border:1px solid #333;">
                Mid Term
              </td>
            </tr>`);
          midTermInserted = true;
        }
        const topic = topicsInModule[t] || topicsInModule[topicsInModule.length - 1] || '';
        if (weekNum > totalWeeks + 1) break;
        rows.push(`
          <tr>
            <td style="padding:6px 10px; border:1px solid #333; text-align:center; width:60px;">${weekNum}</td>
            <td style="padding:6px 10px; border:1px solid #333;">${topic}</td>
            <td style="padding:6px 10px; border:1px solid #333; text-align:center; width:80px;">2</td>
          </tr>`);
        weekNum++;
      }
    }

    // Insert mid-term if it never got inserted
    if (!midTermInserted) {
      rows.splice(midTermWeek - 1, 0, `
        <tr style="background-color:#f5f5f5;">
          <td colspan="3" style="padding:6px 10px; font-weight:bold; text-align:center; border:1px solid #333;">
            Mid Term
          </td>
        </tr>`);
    }

    // Always add a revision row
    rows.push(`
      <tr>
        <td style="padding:6px 10px; border:1px solid #333; text-align:center;">16</td>
        <td style="padding:6px 10px; border:1px solid #333;">Revision</td>
        <td style="padding:6px 10px; border:1px solid #333; text-align:center;">2</td>
      </tr>`);

    return rows.join('');
  };

  // Build catalog description from projects + domain context
  const buildCatalogDescription = () => {
    if (catalogDescription) return catalogDescription;
    let desc = `This course introduces students to the foundational concepts of ${courseName}, contextualized within the ${domain} domain. `;
    if (projects && projects.length > 0) {
      desc += `Students will explore real-world ${domain} projects including: `;
      desc += projects.map(p => p.title).join(', ') + '. ';
      desc += `Core concepts covered include: `;
      const allConcepts = projects.flatMap(p => p.concepts || []);
      const unique = [...new Set(allConcepts)];
      desc += unique.join(', ') + '. ';
    }
    if (syllabus && syllabus.length > 0) {
      desc += `The curriculum is structured around ${syllabus.length} modules covering: `;
      desc += syllabus.map(m => m.topics?.join(', ')).join('; ') + '.';
    }
    return desc;
  };

  const catalogDesc = buildCatalogDescription();
  const weekRows = buildWeekTable();

  // Build CLO numbered list
  const closList = clos.map((clo, idx) =>
    `<p style="margin:4px 0;">${idx + 1}. ${clo.description} <em style="color:#555;">[${clo.bloomLevel || ''}]</em></p>`
  ).join('');

  // Build reference list
  const refListHTML = referenceList.length > 0
    ? referenceList.map((ref, i) => `<p style="margin:2px 0;">${i + 1}. ${ref}</p>`).join('')
    : `<p style="margin:2px 0;">1. Refer to course instructor recommendations.</p>`;

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8"/>
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        font-family: "Times New Roman", Times, serif;
        font-size: 11pt;
        color: #000;
        background: #fff;
        padding: 30px 40px;
      }
      .page-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-bottom: 2px solid #000;
        padding-bottom: 10px;
        margin-bottom: 8px;
      }
      .header-logo-left {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .nceac-logo-box {
        border: 2px solid #000;
        padding: 4px 8px;
        font-weight: bold;
        font-size: 10pt;
        background: #fff;
      }
      .header-title {
        text-align: center;
        flex: 1;
      }
      .header-title p { font-size: 11pt; font-weight: bold; }
      .header-form-id {
        text-align: right;
        font-size: 9pt;
        font-weight: bold;
        align-self: flex-end;
      }
      .form-title {
        text-align: center;
        font-size: 13pt;
        font-weight: bold;
        text-decoration: underline;
        margin: 16px 0 18px 0;
        letter-spacing: 1px;
      }
      .info-row {
        display: flex;
        margin-bottom: 10px;
        align-items: flex-start;
      }
      .info-label {
        font-weight: bold;
        min-width: 220px;
        font-size: 11pt;
      }
      .info-value {
        border-bottom: 1px solid #000;
        flex: 1;
        min-height: 20px;
        padding-left: 8px;
        font-size: 11pt;
      }
      .section-title {
        font-weight: bold;
        font-size: 12pt;
        margin: 18px 0 8px 0;
      }
      table.main-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 0;
      }
      table.main-table td {
        border: 1px solid #333;
        padding: 7px 10px;
        vertical-align: top;
        font-size: 11pt;
      }
      table.main-table td.label-cell {
        font-weight: bold;
        width: 32%;
        background-color: #fafafa;
      }
      table.main-table td.value-cell {
        width: 68%;
      }
      .assessment-row { display: flex; gap: 40px; }
      .assessment-item { display: flex; justify-content: space-between; gap: 12px; min-width: 120px; }
      .week-table { width: 100%; border-collapse: collapse; }
      .week-table th {
        border: 1px solid #333;
        padding: 6px 10px;
        background: #f0f0f0;
        font-weight: bold;
        text-align: center;
        font-size: 11pt;
      }
      .time-table { width: 100%; border-collapse: collapse; }
      .time-table th, .time-table td {
        border: 1px solid #333;
        padding: 6px 10px;
        text-align: center;
        font-size: 11pt;
      }
      .time-table th { font-weight: bold; background: #f0f0f0; }
      .signature-section {
        margin-top: 30px;
      }
      .signature-row {
        display: flex;
        gap: 20px;
        margin-top: 14px;
        align-items: flex-end;
      }
      .sig-label { font-size: 11pt; white-space: nowrap; }
      .sig-line {
        border-bottom: 1px solid #000;
        flex: 1;
        min-width: 180px;
        min-height: 18px;
      }
      .page-footer {
        position: fixed;
        bottom: 12px;
        right: 40px;
        font-size: 9pt;
        font-weight: bold;
        color: #333;
      }
    </style>
  </head>
  <body>

    <!-- PAGE HEADER -->
    <div class="page-header">
      <div class="header-logo-left">
        <div class="nceac-logo-box">CASE</div>
      </div>
      <div class="header-title">
        <p>Sir Syed CASE Institute of Technology</p>
        <p>Department of Computer Science</p>
      </div>
      <div>
        <div style="border:1px solid #ccc; width:50px; height:50px; display:flex; align-items:center; justify-content:center; font-size:8pt; color:#999;">CASE</div>
      </div>
    </div>
    <div style="text-align:right; font-size:9pt; font-weight:bold; margin-bottom:6px;">CASE.FORM.001-D</div>

    <!-- FORM TITLE -->
    <div class="form-title">COURSE DESCRIPTION FORM</div>

    <!-- INSTITUTION INFO -->
    <div class="info-row">
      <div class="info-label">INSTITUTION</div>
      <div class="info-value">${institution}</div>
    </div>
    <div class="info-row" style="margin-top:6px;">
      <div class="info-label">PROGRAM (S) TO BE<br/>EVALUATED</div>
      <div class="info-value">${programs}</div>
    </div>

    <!-- SECTION A -->
    <div class="section-title">Course Description</div>

    <table class="main-table">
      <tr>
        <td class="label-cell">Course Code</td>
        <td class="value-cell">${courseCode || '&nbsp;'}</td>
      </tr>
      <tr>
        <td class="label-cell">Course Title</td>
        <td class="value-cell">${courseName}</td>
      </tr>
      <tr>
        <td class="label-cell">Credit Hours</td>
        <td class="value-cell">${creditHours}</td>
      </tr>
      <tr>
        <td class="label-cell">Prerequisites by<br/>Course(s) and Topics</td>
        <td class="value-cell">${prerequisites}</td>
      </tr>
      <tr>
        <td class="label-cell">Assessment Instruments<br/>with Weights <span style="font-weight:normal;">(homework, quizzes, midterms, final, programming assignments, lab work, etc.)</span></td>
        <td class="value-cell">
          <div class="assessment-row">
            <div>
              <div class="assessment-item"><span>Assignments:</span><span>${assessmentWeights.assignments}</span></div>
              <div class="assessment-item"><span>Quizzes:</span><span>${assessmentWeights.quizzes}</span></div>
              <div class="assessment-item"><span>Midterms:</span><span>${assessmentWeights.midterm}</span></div>
              <div class="assessment-item"><span>Project:</span><span>${assessmentWeights.project}</span></div>
              <div class="assessment-item"><span>Final:</span><span>${assessmentWeights.final}</span></div>
            </div>
          </div>
        </td>
      </tr>
      <tr>
        <td class="label-cell">Course Instructor</td>
        <td class="value-cell">${instructor || '&nbsp;'}</td>
      </tr>
      <tr>
        <td class="label-cell">URL (if any)</td>
        <td class="value-cell">${url}</td>
      </tr>
      <tr>
        <td class="label-cell">Current Catalog<br/>Description</td>
        <td class="value-cell" style="line-height:1.6;">${catalogDesc}</td>
      </tr>
      <tr>
        <td class="label-cell">Textbook</td>
        <td class="value-cell">${textbook}</td>
      </tr>
      <tr>
        <td class="label-cell">Reference Material</td>
        <td class="value-cell">${refListHTML}</td>
      </tr>
      <tr>
        <td class="label-cell">Course Learning<br/>Outcomes</td>
        <td class="value-cell">
          <p style="margin-bottom:6px;">Upon successful completion of this course, students should be able to:</p>
          ${closList}
        </td>
      </tr>
      <tr>
        <td class="label-cell">
          Topics Covered in the Course, with Number of Lectures on Each Topic
          <span style="font-weight:normal;"> (assume 15-week instruction and one-hour lectures)</span>
        </td>
        <td class="value-cell" style="padding:0;">
          <table class="week-table">
            <thead>
              <tr>
                <th style="width:60px;">Week</th>
                <th>Topics</th>
                <th style="width:80px;">No. of<br/>Lectures</th>
              </tr>
            </thead>
            <tbody>
              ${weekRows}
            </tbody>
          </table>
        </td>
      </tr>
      <tr>
        <td class="label-cell">Laboratory<br/>Projects/Experiments<br/>Done in the Course</td>
        <td class="value-cell">${labWork}</td>
      </tr>
      <tr>
        <td class="label-cell">Programming<br/>Assignments Done in the Course</td>
        <td class="value-cell">${programmingAssignments}</td>
      </tr>
      <tr>
        <td class="label-cell">Class Time Spent on (in credit hours)</td>
        <td class="value-cell" style="padding:0;">
          <table class="time-table">
            <thead>
              <tr>
                <th>Theory</th>
                <th>Problem<br/>Analysis</th>
                <th>Solution<br/>Design</th>
                <th>Social and Ethical<br/>Issues</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>${classTime.theory}</td>
                <td>${classTime.problemAnalysis}</td>
                <td>${classTime.solutionDesign}</td>
                <td>${classTime.socialEthical}</td>
              </tr>
            </tbody>
          </table>
        </td>
      </tr>
      <tr>
        <td class="label-cell">Oral and Written<br/>Communications</td>
        <td class="value-cell">${oralWritten}</td>
      </tr>
    </table>

    <!-- SIGNATURE SECTION -->
    <div class="signature-section">
      <div class="signature-row">
        <span class="sig-label">Instructor Name</span>
        <div class="sig-line"></div>
      </div>
      <div class="signature-row">
        <span class="sig-label">Instructor Signature</span>
        <div class="sig-line"></div>
      </div>
      <div class="signature-row">
        <span class="sig-label">Date</span>
        <div class="sig-line"></div>
      </div>
    </div>

    <div class="page-footer">CASE.FORM.001.D</div>

  </body>
  </html>`;
};


/**
 * Export to PDF in University format
 */
export const exportNCEACPDF = ({
  courseName,
  courseCode,
  creditHours,
  prerequisites,
  instructor,
  domain,
  catalogDescription,
  textbook,
  referenceList,
  clos,
  syllabus,
  projects,
  institution,
  programs,
  assessmentWeights,
  labWork,
  programmingAssignments,
  classTime,
  oralWritten,
  url
}) => {
  const html = generateNCEACFormHTML({
    courseName,
    courseCode,
    creditHours,
    prerequisites,
    instructor,
    domain,
    catalogDescription,
    textbook,
    referenceList,
    clos,
    syllabus,
    projects,
    institution,
    programs,
    assessmentWeights,
    labWork,
    programmingAssignments,
    classTime,
    oralWritten,
    url
  });

  const element = document.createElement('div');
  element.innerHTML = html;

  const opt = {
    margin: [10, 10, 10, 10],
    filename: `CASE_Course_Description_${(courseName || 'Course').replace(/\s+/g, '_')}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, letterRendering: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  return html2pdf().from(element).set(opt).save();
};
