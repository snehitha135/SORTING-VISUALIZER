const newArrayBtn = document.getElementById('newArrayBtn');
const bubbleSortBtn = document.getElementById('bubbleSortBtn');
const selectionSortBtn = document.getElementById('selectionSortBtn');
const insertionSortBtn = document.getElementById('insertionSortBtn');
const mergeSortBtn = document.getElementById('mergeSortBtn');
const quickSortBtn = document.getElementById('quickSortBtn');
const prevStepBtn = document.getElementById('prevStepBtn');
const nextStepBtn = document.getElementById('nextStepBtn');
const playBtn = document.getElementById('playBtn');
const speedSlider = document.getElementById('speedSlider');
const speedValue = document.getElementById('speedValue');
const barsContainer = document.getElementById('barsContainer');
const currentAlgorithmLabel = document.getElementById('currentAlgorithm');
const currentStepLabel = document.getElementById('currentStep');
const complexityBest = document.getElementById('complexityBest');
const complexityAverage = document.getElementById('complexityAverage');
const complexityWorst = document.getElementById('complexityWorst');
const explanationTitle = document.getElementById('explanationTitle');
const explanationText = document.getElementById('explanationText');
const explanationList = document.getElementById('explanationList');
const soundToggle = document.getElementById('soundToggle');
const themeToggle = document.getElementById('themeToggle');

const audioContext = new (window.AudioContext || window.webkitAudioContext)();
let playInterval = null;

// The app state keeps main values, array steps and UI settings.
let state = {
  array: [],
  steps: [],
  currentStep: 0,
  algorithm: 'Bubble Sort',
  isPlaying: false,
  speed: 5,
  soundEnabled: false,
};

// Metadata for each algorithm shown in the UI.
const algorithmData = {
  'Bubble Sort': {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    title: 'Bubble Sort',
    text: 'Bubble Sort compares adjacent values and moves the largest unsorted element to the end. It is easy to visualize because each pass reduces the unsorted portion by one element.',
    bullets: [
      'Compare neighboring bars and highlight them.',
      'Swap if the left value is larger than the right.',
      'Continue passes until the array is fully sorted.',
    ],
  },
  'Selection Sort': {
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    title: 'Selection Sort',
    text: 'Selection Sort finds the smallest element in the unsorted portion and swaps it into position. It is great for step-by-step visualization of minimum selection and swap operations.',
    bullets: [
      'Find the smallest element from the unsorted section.',
      'Highlight the candidate and current minimum.',
      'Swap the minimum into its final position.',
    ],
  },
  'Insertion Sort': {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    title: 'Insertion Sort',
    text: 'Insertion Sort builds a sorted section on the left by inserting one item at a time. It is efficient for nearly sorted arrays and easy to track on the screen.',
    bullets: [
      'Compare the current key value with sorted elements.',
      'Shift elements to the right to make room.',
      'Insert the key into the correct sorted position.',
    ],
  },
  'Merge Sort': {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    title: 'Merge Sort',
    text: 'Merge Sort splits the array into smaller parts and merges them back in sorted order. This divide-and-conquer approach creates beautiful merging animations.',
    bullets: [
      'Split the array into left and right halves recursively.',
      'Compare the smallest values from each half.',
      'Merge items back together in sorted order.',
    ],
  },
  'Quick Sort': {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
    title: 'Quick Sort',
    text: 'Quick Sort chooses a pivot and partitions items around it. It creates fast, in-place partition steps and is an advanced visualization for comparing and swapping across the list.',
    bullets: [
      'Choose a pivot element and highlight it.',
      'Partition array values into lower and higher groups.',
      'Recursively sort the partitions and show movement.',
    ],
  },
};

// Create a new random array and reset step state.
const createNewArray = () => {
  state.array = Array.from({ length: 24 }, () => Math.floor(Math.random() * 260) + 20);
  state.steps = [];
  state.currentStep = 0;
  state.isPlaying = false;
  updatePlayButton();
  renderStep();
};

const pushStep = (array, action, indices = [], sortedIndices = [], description = '') => {
  state.steps.push({
    array: [...array],
    action,
    indices: [...indices],
    sorted: [...sortedIndices],
    description,
  });
};

const bubbleSortSteps = (array) => {
  const data = [...array];
  const steps = [];
  const n = data.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      steps.push({ array: [...data], action: 'compare', indices: [j, j + 1], sorted: [...Array(i).keys()].map((x) => n - 1 - x), description: `Comparing index ${j} and ${j + 1}` });
      if (data[j] > data[j + 1]) {
        [data[j], data[j + 1]] = [data[j + 1], data[j]];
        steps.push({ array: [...data], action: 'swap', indices: [j, j + 1], sorted: [...Array(i).keys()].map((x) => n - 1 - x), description: `Swapped ${data[j]} and ${data[j + 1]}` });
      }
    }
  }
  steps.push({ array: [...data], action: 'done', indices: [], sorted: [...Array(n).keys()], description: 'Array is fully sorted' });
  return steps;
};

const selectionSortSteps = (array) => {
  const data = [...array];
  const steps = [];
  const n = data.length;
  for (let i = 0; i < n - 1; i++) {
    let minIndex = i;
    for (let j = i + 1; j < n; j++) {
      steps.push({ array: [...data], action: 'compare', indices: [minIndex, j], sorted: [...Array(i).keys()], description: `Comparing index ${minIndex} and ${j}` });
      if (data[j] < data[minIndex]) {
        minIndex = j;
        steps.push({ array: [...data], action: 'compare', indices: [minIndex], sorted: [...Array(i).keys()], description: `New minimum found at index ${minIndex}` });
      }
    }
    if (minIndex !== i) {
      [data[i], data[minIndex]] = [data[minIndex], data[i]];
      steps.push({ array: [...data], action: 'swap', indices: [i, minIndex], sorted: [...Array(i).keys()], description: `Swapped value into position ${i}` });
    }
  }
  steps.push({ array: [...data], action: 'done', indices: [], sorted: [...Array(n).keys()], description: 'Selection sort complete' });
  return steps;
};

const insertionSortSteps = (array) => {
  const data = [...array];
  const steps = [];
  const n = data.length;
  for (let i = 1; i < n; i++) {
    let key = data[i];
    let j = i - 1;
    steps.push({ array: [...data], action: 'compare', indices: [j, i], sorted: [...Array(i).keys()], description: `Insert value at index ${i}` });
    while (j >= 0 && data[j] > key) {
      data[j + 1] = data[j];
      steps.push({ array: [...data], action: 'swap', indices: [j, j + 1], sorted: [...Array(i).keys()], description: `Shifted value from ${j} to ${j + 1}` });
      j -= 1;
      if (j >= 0) {
        steps.push({ array: [...data], action: 'compare', indices: [j, i], sorted: [...Array(i).keys()], description: `Compare index ${j} with key` });
      }
    }
    data[j + 1] = key;
    steps.push({ array: [...data], action: 'swap', indices: [j + 1, i], sorted: [...Array(i).keys()], description: `Inserted key into position ${j + 1}` });
  }
  steps.push({ array: [...data], action: 'done', indices: [], sorted: [...Array(n).keys()], description: 'Insertion sort finished' });
  return steps;
};

const mergeSortSteps = (array) => {
  const steps = [];
  const data = [...array];

  const merge = (left, mid, right) => {
    const leftPart = data.slice(left, mid + 1);
    const rightPart = data.slice(mid + 1, right + 1);
    let i = 0, j = 0, k = left;

    while (i < leftPart.length && j < rightPart.length) {
      steps.push({ array: [...data], action: 'compare', indices: [left + i, mid + 1 + j], sorted: [], description: `Comparing values for merge` });
      if (leftPart[i] <= rightPart[j]) {
        data[k] = leftPart[i++];
      } else {
        data[k] = rightPart[j++];
      }
      steps.push({ array: [...data], action: 'swap', indices: [k], sorted: [], description: `Merged element at index ${k}` });
      k++;
    }
    while (i < leftPart.length) {
      data[k] = leftPart[i++];
      steps.push({ array: [...data], action: 'swap', indices: [k], sorted: [], description: `Copy remainder from left side` });
      k++;
    }
    while (j < rightPart.length) {
      data[k] = rightPart[j++];
      steps.push({ array: [...data], action: 'swap', indices: [k], sorted: [], description: `Copy remainder from right side` });
      k++;
    }
  };

  const mergeSort = (left, right) => {
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);
    mergeSort(left, mid);
    mergeSort(mid + 1, right);
    merge(left, mid, right);
  };

  mergeSort(0, data.length - 1);
  steps.push({ array: [...data], action: 'done', indices: [], sorted: [...Array(data.length).keys()], description: 'Merge sort complete' });
  return steps;
};

const quickSortSteps = (array) => {
  const steps = [];
  const data = [...array];

  const partition = (low, high) => {
    const pivot = data[high];
    let pivotIndex = low;
    steps.push({ array: [...data], action: 'compare', indices: [high], sorted: [], description: `Choose pivot at index ${high}` });
    for (let j = low; j < high; j++) {
      steps.push({ array: [...data], action: 'compare', indices: [j, high], sorted: [], description: `Compare index ${j} with pivot` });
      if (data[j] < pivot) {
        [data[pivotIndex], data[j]] = [data[j], data[pivotIndex]];
        steps.push({ array: [...data], action: 'swap', indices: [pivotIndex, j], sorted: [], description: `Swap smaller item into partition` });
        pivotIndex++;
      }
    }
    [data[pivotIndex], data[high]] = [data[high], data[pivotIndex]];
    steps.push({ array: [...data], action: 'swap', indices: [pivotIndex, high], sorted: [], description: `Move pivot into index ${pivotIndex}` });
    return pivotIndex;
  };

  const quickSort = (low, high) => {
    if (low >= high) return;
    const pivotIndex = partition(low, high);
    quickSort(low, pivotIndex - 1);
    quickSort(pivotIndex + 1, high);
  };

  quickSort(0, data.length - 1);
  steps.push({ array: [...data], action: 'done', indices: [], sorted: [...Array(data.length).keys()], description: 'Quick sort complete' });
  return steps;
};

const setAlgorithm = (name) => {
  state.algorithm = name;
  state.currentStep = 0;
  state.steps = [];
  updateComplexity();
  updateDescription();
  updateButtons();
};

const updateComplexity = () => {
  const algo = algorithmData[state.algorithm];
  complexityBest.textContent = algo.best;
  complexityAverage.textContent = algo.average;
  complexityWorst.textContent = algo.worst;
  currentAlgorithmLabel.textContent = algo.title;
};

const updateDescription = () => {
  const algo = algorithmData[state.algorithm];
  explanationTitle.textContent = algo.title;
  explanationText.textContent = algo.text;
  explanationList.innerHTML = algo.bullets.map(item => `<li>${item}</li>`).join('');
};

const updateButtons = () => {
  [bubbleSortBtn, selectionSortBtn, insertionSortBtn, mergeSortBtn, quickSortBtn].forEach(button => {
    button.classList.toggle('primary-btn', button.textContent === state.algorithm);
  });
};

const stepDescription = document.getElementById('stepDescription');

const renderStep = () => {
  // Choose the current step or show the unsorted array if no steps exist yet
  const step = state.steps[state.currentStep] || { array: state.array, action: '', indices: [], sorted: [] };
  const arrayToDraw = step.array;
  barsContainer.innerHTML = '';

  arrayToDraw.forEach((value, index) => {
    const bar = document.createElement('div');
    bar.classList.add('bar');
    bar.style.height = `${value}px`;
    bar.dataset.value = value;

    // Highlight compare and swap actions with distinct colors
    if (step.action === 'compare' && step.indices.includes(index)) {
      bar.classList.add('compare');
    }
    if (step.action === 'swap' && step.indices.includes(index)) {
      bar.classList.add('swap');
    }

    // Mark sorted indices when a step includes them or the entire array is done
    if (step.action === 'done' || step.sorted.includes(index)) {
      bar.classList.add('sorted');
    }

    barsContainer.appendChild(bar);
  });

  // Show the current step number and total available steps
  currentStepLabel.textContent = `${Math.min(state.currentStep + 1, state.steps.length)} / ${state.steps.length}`;
  stepDescription.textContent = step.description || 'Use Next / Previous to move one step at a time and watch the sorting logic unfold.';
};

const pauseAnimation = () => {
  state.isPlaying = false;
  updatePlayButton();
  if (playInterval) {
    clearInterval(playInterval);
    playInterval = null;
  }
};

const updatePlayButton = () => {
  playBtn.textContent = state.isPlaying ? 'Pause' : 'Play';
};

const playSound = (frequency = 220, duration = 0.08) => {
  if (!state.soundEnabled) return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = 'triangle';
  oscillator.frequency.value = frequency;
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  gain.gain.value = 0.12;
  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
};

const runStep = (stepIndex) => {
  state.currentStep = Math.max(0, Math.min(stepIndex, state.steps.length - 1));
  renderStep();
  const step = state.steps[state.currentStep];
  if (step?.action === 'swap') playSound(320);
  if (step?.action === 'compare') playSound(220, 0.04);
};

const startPlay = () => {
  if (state.steps.length === 0) return;
  state.isPlaying = true;
  updatePlayButton();
  const intervalMs = 700 - state.speed * 60;
  playInterval = setInterval(() => {
    if (state.currentStep >= state.steps.length - 1) {
      pauseAnimation();
      return;
    }
    runStep(state.currentStep + 1);
  }, intervalMs);
};

// Generate the step-by-step animation data for the selected algorithm.
const prepareAlgorithm = () => {
  const arrayCopy = [...state.array];
  switch (state.algorithm) {
    case 'Bubble Sort':
      state.steps = bubbleSortSteps(arrayCopy);
      break;
    case 'Selection Sort':
      state.steps = selectionSortSteps(arrayCopy);
      break;
    case 'Insertion Sort':
      state.steps = insertionSortSteps(arrayCopy);
      break;
    case 'Merge Sort':
      state.steps = mergeSortSteps(arrayCopy);
      break;
    case 'Quick Sort':
      state.steps = quickSortSteps(arrayCopy);
      break;
  }
  state.currentStep = 0;
  renderStep();
};

newArrayBtn.addEventListener('click', () => {
  createNewArray();
});

bubbleSortBtn.addEventListener('click', () => {
  setAlgorithm('Bubble Sort');
  prepareAlgorithm();
});
selectionSortBtn.addEventListener('click', () => {
  setAlgorithm('Selection Sort');
  prepareAlgorithm();
});

insertionSortBtn.addEventListener('click', () => {
  setAlgorithm('Insertion Sort');
  prepareAlgorithm();
});

mergeSortBtn.addEventListener('click', () => {
  setAlgorithm('Merge Sort');
  prepareAlgorithm();
});

quickSortBtn.addEventListener('click', () => {
  setAlgorithm('Quick Sort');
  prepareAlgorithm();
});

prevStepBtn.addEventListener('click', () => {
  pauseAnimation();
  if (state.currentStep > 0) {
    runStep(state.currentStep - 1);
  }
});

nextStepBtn.addEventListener('click', () => {
  pauseAnimation();
  if (state.currentStep < state.steps.length - 1) {
    runStep(state.currentStep + 1);
  }
});

playBtn.addEventListener('click', () => {
  if (state.isPlaying) {
    pauseAnimation();
    return;
  }
  if (state.steps.length === 0) {
    prepareAlgorithm();
  }
  startPlay();
});

speedSlider.addEventListener('input', (event) => {
  state.speed = Number(event.target.value);
  speedValue.textContent = state.speed;
  if (state.isPlaying) {
    pauseAnimation();
    startPlay();
  }
});

soundToggle.addEventListener('click', () => {
  state.soundEnabled = !state.soundEnabled;
  soundToggle.textContent = state.soundEnabled ? '🔊 Sound On' : '🔇 Sound';
});

themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  themeToggle.textContent = document.body.classList.contains('dark') ? '☀️ Light' : '🌙 Dark';
});

window.addEventListener('resize', () => {
  renderStep();
});

// Initialize state and render
createNewArray();
setAlgorithm('Bubble Sort');
prepareAlgorithm();
updateButtons();
