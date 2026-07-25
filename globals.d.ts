/**
 * AppStorage - A namespace for managing LazyOMR application data in localStorage.
 * Provides methods to get, save, update, and delete settings, exams, and results.
 */
declare const AppStorage: {
  /**
   * Retrieves the current LazyOMR settings from localStorage.
   * @returns {Settings} The current settings.
   */
  getSettings: () => Settings;

  /**
   * Saves the LazyOMR settings to localStorage.
   * @param {Partial<Settings>} patch - The settings to update.
   * @returns {Settings} The updated settings.
   */
  saveSettings: (patch: Partial<Settings>) => Settings;

  /**
   * Retrieves the list of all exams from localStorage.
   * @returns {Array<Exam> | null} The list of exams.
   */
  getExams: () => Exam[];

  /**
   * Saves the list of all exams to localStorage.
   * @param {Array<Exam>} exams - The list of exams to save.
   */
  saveExams: (exams: Exam[]) => void;

  /**
   * Retrieves an exam by its ID from localStorage.
   * @param {string} id - The ID of the exam to retrieve.
   * @returns {Exam | null} The exam if found, otherwise null.
   */
  getExam: (examId: string) => Exam | null;

  /**
   * Creates a new exam.
   * @param {Object} options - The options for the new exam.
   * @param {string} options.title - The title of the exam.
   * @param {string} options.date - The date of the exam.
   * @param {number} options.numQuestions - The number of questions in the exam.
   * @param {Array<string>} options.answerKey - The answer key for the exam.
   * @returns {Exam} The created exam.
   */
  createExam: (options: {
    title: string;
    date: string;
    numQuestions: number;
    answerKey: string[];
  }) => Exam;

  /**
   * Updates an existing exam.
   * @param {string} id - The ID of the exam to update.
   * @param {Partial<Exam>} patch - The changes to apply to the exam.
   * @returns {Exam | null} The updated exam if found, otherwise null.
   */
  updateExam: (examId: string, patch: Partial<Exam>) => Exam | null;

  /**
   * Deletes an exam from localStorage.
   * @param {string} id - The ID of the exam to delete.
   */
  deleteExam: (examId: string) => void;

  /**
   * Adds a result to an exam.
   * @param {string} examId - The ID of the exam to add the result to.
   * @param {Object} result - The result to add.
   * @returns {number | null} Returns the index of the added result
   */
  addResultToExam: (examId: string, result: Result[]) => number | null;

  /**
   * Deletes a result from an exam.
   * @param {string} examId - The ID of the exam to delete the result from.
   * @param {string} resultId - The ID of the result to delete.
   * @returns {Exam | null} The updated exam if found, otherwise null.
   */
  deleteResultFromExam: (examId: string, resultId: string) => Exam | null;

  /**
   * Clears all LazyOMR data from localStorage.
   */
  clearAllData: () => void;
};

//==========================

/**
 * LayoutUtils - A namespace for layout-related utility functions and constants.
 * Provides methods to convert between millimeters and pixels, and defines the layout of the OMR sheet.
 */
declare const LayoutUtils: {
  /**
   * @typedef {Object} Layout
   * @property {Object} page - The page dimensions in millimeters.
   * @property {Object} marker - The marker dimensions and inset in millimeters.
   * @property {Object} header - The header position and height in millimeters.
   * @property {Object} noteBox - The note box position in millimeters.
   * @property {Object} studentInfo - The student info fields position and height in millimeters.
   * @property {Object} grid - The bubble grid layout, including number of questions, columns, options, gaps, and bubble size in millimeters.
   */
  LAYOUT_MM: {
    page: { width: number; height: number };
    marker: { size: number; inset: number };
    header: { top: number; height: number };
    noteBox: { top: number };
    studentInfo: { top: number; height: number };
    grid: {
      top: number;
      bottom: number;
      numQuestions: number;
      columns: number;
      optionsPerQuestion: number;
      optionLabels: string[];
      colGap: number;
      bubbleDiameter: number;
      bubbleGap: number;
      questionLabelWidth: number;
    };
  };

  /**
   * @constant {number} PX_PER_MM - The number of pixels per millimeter in the canonical pixel space.
   * Used for all canonical (post-dewarp) pixel calculations.
   * Chosen to keep the warped canvas a manageable size for phone-grade cameras while giving enough resolution per bubble (~17px bubble diameter).
   */
  readonly PX_PER_MM: number;

  /**
   * Converts millimeters to pixels based on the PX_PER_MM constant.
   * @param {number} mm - The value in millimeters to convert.
   * @returns {number} The value in pixels.
   */
  mmToPx: (mm: number) => number;

  /**
   * Returns the 4 marker corner points in canonical pixel space, in the
   * fixed order [topLeft, topRight, bottomRight, bottomLeft].
   * @returns {Array<{x: number, y: number}>} The marker corner points in pixel coordinates.
   */
  getCanonicalMarkerCenters: () => Array<{ x: number; y: number }>;

  /**
   * Returns the size of the canonical pixel space.
   * @returns {{width: number, height: number}} The width and height in pixels.
   */
  getCanonicalSize: () => { width: number; height: number };

  /**
   * Returns the full list of bubble centers in canonical millimeter space,
   * one entry per (question, option).
   * @returns {Array<{question: number, option: string, xMm: number, yMm: number}>} The bubble centers in millimeter coordinates.
   */
  getBubbleGrid: () => Array<{
    question: number;
    option: string;
    xMm: number;
    yMm: number;
  }>;

  /**
   * Returns the full list of bubble centers in canonical pixel space,
   * one entry per (question, option).
   * @returns {Array<{question: number, option: string, x: number, y: number}>} The bubble centers in pixel coordinates.
   */
  getBubbleGridPx: () => Array<{
    question: number;
    option: string;
    x: number;
    y: number;
  }>;
};
