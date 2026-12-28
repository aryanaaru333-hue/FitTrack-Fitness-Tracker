// ==========================================
// FITTRACK - FITNESS TRACKER
// JavaScript
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    // ======================================
    // 1. SELECT ELEMENTS
    // ======================================

    const navLinks = document.querySelectorAll(".nav-link");
    const pages = document.querySelectorAll(".page");

    const totalWorkouts = document.getElementById("totalWorkouts");
    const totalMinutes = document.getElementById("totalMinutes");
    const totalCalories = document.getElementById("totalCalories");

    const startWorkout = document.getElementById("startWorkout");
    const quickWorkout = document.getElementById("quickWorkout");
    const quickCalories = document.getElementById("quickCalories");

    const workoutForm = document.getElementById("workoutForm");
    const workoutName = document.getElementById("workoutName");
    const workoutDuration = document.getElementById("workoutDuration");
    const workoutCalories = document.getElementById("workoutCalories");

    const recentWorkouts = document.getElementById("recentWorkouts");
    const previousWorkoutsHistory = document.getElementById("previousWorkoutsHistory");
    const toggleWorkoutHistory = document.getElementById("toggleWorkoutHistory");
    const workoutHistory = document.getElementById("workoutHistory");
    const scrollTrainingHistoryButton = document.getElementById("scrollTrainingHistory");

    const calorieForm = document.getElementById("calorieForm");
    const foodName = document.getElementById("foodName");
    const foodQuantity = document.getElementById("foodQuantity");
    const foodHistory = document.getElementById("foodHistory");
    const dailyCalories = document.getElementById("dailyCalories");

    const chartFilter = document.getElementById("chartFilter");
    const durationButtons = document.querySelectorAll(".duration-btn");

    let weeklyChart = null;
    let progressChart = null;


    // ======================================
    // 2. LOCAL STORAGE
    // ======================================

    function loadData(key) {

        try {
            return JSON.parse(localStorage.getItem(key)) || [];
        } catch (error) {
            return [];
        }
    }

    let workouts = loadData("fittrackWorkouts");
    let foods = loadData("fittrackFoods");

    function saveData() {

        localStorage.setItem(
            "fittrackWorkouts",
            JSON.stringify(workouts)
        );

        localStorage.setItem(
            "fittrackFoods",
            JSON.stringify(foods)
        );
    }


    // ======================================
    // 3. PAGE NAVIGATION
    // ======================================

    function showPage(pageName) {

        pages.forEach(page => {
            page.classList.remove("active");
        });

        navLinks.forEach(link => {
            link.classList.remove("active");
        });

        const selectedPage = document.getElementById(pageName);

        if (!selectedPage) return;

        selectedPage.classList.add("active");

        navLinks.forEach(link => {
            if (link.dataset.page === pageName) {
                link.classList.add("active");
            }
        });

        if (pageName === "home") {
            updateDashboard();
        }

        if (pageName === "workout") {
            renderWorkouts();
        }

        if (pageName === "progress") {
            updateProgressChart();
        }

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    navLinks.forEach(link => {

        link.addEventListener("click", event => {

            event.preventDefault();

            showPage(link.dataset.page);
        });
    });

    startWorkout?.addEventListener("click", () => {
        showPage("workout");
    });

    quickWorkout?.addEventListener("click", () => {
        showPage("workout");
    });

    quickCalories?.addEventListener("click", () => {
        showPage("calories");
    });


    // ======================================
    // 4. HELPER FUNCTIONS
    // ======================================

    function getToday() {

        return getDateKey(new Date());
    }

    function getDateKey(date) {

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function formatDate(date) {

        return new Date(
            date + "T00:00:00"
        ).toLocaleDateString("en-IN", {

            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    function escapeHTML(value) {

        const div = document.createElement("div");

        div.textContent = String(value);

        return div.innerHTML;
    }

    function generateId() {

        return Date.now().toString() +
            Math.random().toString(36).slice(2);
    }

    function setText(element, value) {

        if (element) {
            element.textContent = value;
        }
    }


    // ======================================
    // 5. WORKOUT CALORIE ESTIMATE
    // ======================================

    const calorieRates = {

        walking: 3,
        running: 9,
        cycling: 6,
        yoga: 2,
        swimming: 7,
        skipping: 10,
        dancing: 5,
        "strength training": 5,
        "jumping jacks": 8,
        stretching: 2,
        hiking: 5,
        other: 4
    };

    function calculateWorkoutCalories() {

        if (!workoutName ||
            !workoutDuration ||
            !workoutCalories) return;

        const activity = workoutName.value
            .trim()
            .toLowerCase();

        const duration = Number(
            workoutDuration.value
        );

        if (
            !activity ||
            !Number.isFinite(duration) ||
            duration <= 0
        ) {
            workoutCalories.value = "";
            return;
        }

        const rate = calorieRates[activity] || 4;

        workoutCalories.value = Math.round(
            rate * duration
        );
    }

    durationButtons.forEach(button => {

        button.addEventListener("click", () => {

            workoutDuration.value =
                button.dataset.duration;

            durationButtons.forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            calculateWorkoutCalories();
        });
    });

    workoutDuration?.addEventListener("input", () => {

        durationButtons.forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.duration === workoutDuration.value
            );
        });

        calculateWorkoutCalories();
    });

    workoutName?.addEventListener(
        "input",
        calculateWorkoutCalories
    );


    // ======================================
    // 6. ADD WORKOUT
    // ======================================

    workoutForm?.addEventListener("submit", event => {

        event.preventDefault();

        const name = workoutName.value.trim();

        const duration = Number(
            workoutDuration.value
        );

        const calories = Number(
            workoutCalories.value
        );

        if (
            !name ||
            !Number.isFinite(duration) ||
            duration <= 0 ||
            !Number.isFinite(calories) ||
            calories < 0
        ) {

            alert("Please enter valid workout details.");

            return;
        }

        const workout = {

            id: generateId(),
            name: name,
            duration: duration,
            calories: calories,
            date: getToday()
        };

        workouts.push(workout);

        saveData();

        workoutForm.reset();

        durationButtons.forEach(button => {
            button.classList.remove("active");
        });

        workoutCalories.value = "";

        renderWorkouts();
        updateDashboard();
        updateProgressChart();
    });


    // ======================================
    // 7. HOME - YOUR RECENT MOVES
    // ======================================

    function renderRecentWorkouts() {

        if (!recentWorkouts) return;

        recentWorkouts.innerHTML = "";

        const todayWorkouts = [...workouts]
            .reverse()
            .filter(workout =>
                workout.date === getToday()
            );

        if (todayWorkouts.length === 0) {

            recentWorkouts.innerHTML = `
                <p class="empty-message">
                    No workouts completed today.
                </p>
            `;

            return;
        }

        todayWorkouts.forEach(workout => {

            const item = document.createElement("div");

            item.className =
                "history-item workout-item";

            item.innerHTML = `
                <div class="history-info">
                    <h3>${escapeHTML(workout.name)}</h3>
                    <span class="previous-workout-date">Today</span>
                </div>
                <div class="previous-workout-stats">
                    <span class="previous-workout-duration"><strong>${workout.duration}</strong><small>MIN</small></span>
                    <span class="previous-workout-calories"><strong>${workout.calories}</strong><small>KCAL</small></span>
                </div>
            `;

            recentWorkouts.appendChild(item);
        });
    }


    // ======================================
    // 8. HOME - PREVIOUS 7 DAYS
    // ======================================

    function renderPreviousWorkouts() {

        if (!previousWorkoutsHistory) return;

        previousWorkoutsHistory.innerHTML = "";

        const today = getToday();

        const sevenDaysAgo = new Date();

        sevenDaysAgo.setDate(
            sevenDaysAgo.getDate() - 7
        );

        const startDate = getDateKey(sevenDaysAgo);

        const previousWorkouts = [...workouts]
            .reverse()
            .filter(workout =>
                workout.date >= startDate &&
                workout.date < today
            );

        if (previousWorkouts.length === 0) {

            previousWorkoutsHistory.innerHTML = `
                <p class="empty-message">
                    No workouts in the previous 7 days.
                </p>
            `;

            return;
        }

        previousWorkouts.forEach(workout => {

            const item = document.createElement("div");

            item.className = "previous-workout-row";

            item.innerHTML = `
                <div class="previous-workout-details">
                    <h3>${escapeHTML(workout.name)}</h3>
                    <span class="previous-workout-date">${formatDate(workout.date)}</span>
                </div>
                <div class="previous-workout-stats">
                    <span class="previous-workout-duration"><strong>${workout.duration}</strong><small>MIN</small></span>
                    <span class="previous-workout-calories"><strong>${workout.calories}</strong><small>KCAL</small></span>
                </div>
            `;

            previousWorkoutsHistory.appendChild(item);
        });
    }


    // ======================================
    // 9. HISTORY TOGGLE BUTTON
    // ======================================

    if (toggleWorkoutHistory &&
        previousWorkoutsHistory) {

        previousWorkoutsHistory.hidden = true;

        previousWorkoutsHistory.style.display = "none";

        toggleWorkoutHistory.addEventListener(
            "click",
            () => {

                const isHidden =
                    previousWorkoutsHistory.hidden;

                previousWorkoutsHistory.hidden =
                    !isHidden;

                previousWorkoutsHistory.style.display =
                    isHidden ? "flex" : "none";

                toggleWorkoutHistory.textContent =
                    isHidden
                        ? "Hide Previous 7 Days ↑"
                        : "View Previous 7 Days ↓";

                toggleWorkoutHistory.setAttribute(
                    "aria-expanded",
                    String(isHidden)
                );
            }
        );
    }


    // ======================================
    // 10. YOUR TRAINING HISTORY
    // ======================================

    function renderWorkouts() {

        if (!workoutHistory) return;

        if (scrollTrainingHistoryButton) {
            scrollTrainingHistoryButton.hidden = true;
        }

        workoutHistory.innerHTML = "";

        if (workouts.length === 0) {

            workoutHistory.innerHTML = `
                <p class="empty-message">
                    No workouts yet.
                    Start your first workout!
                </p>
            `;

            return;
        }

        [...workouts].reverse().forEach(workout => {

            const item = document.createElement("div");

            item.className = "training-history-row";

            item.innerHTML = `
                <div class="previous-workout-details">
                    <h3>${escapeHTML(workout.name)}</h3>
                    <span class="previous-workout-date">${formatDate(workout.date)}</span>
                </div>
                <div class="previous-workout-stats">
                    <span class="previous-workout-duration"><strong>${workout.duration}</strong><small>MIN</small></span>
                    <span class="previous-workout-calories"><strong>${workout.calories}</strong><small>KCAL</small></span>
                </div>
                <button
                    type="button"
                    class="delete-btn delete-button training-history-delete"
                    aria-label="Delete ${escapeHTML(workout.name)} workout"
                    title="Delete workout"
                >
                    &times;
                </button>
            `;

            item.querySelector("button")
                .addEventListener("click", () => {

                    deleteWorkout(workout.id);
                });

            workoutHistory.appendChild(item);
        });

        updateTrainingHistoryScrollButton();
    }

    function updateTrainingHistoryScrollButton() {

        if (!workoutHistory || !scrollTrainingHistoryButton) return;

        scrollTrainingHistoryButton.hidden =
            workoutHistory.scrollTop + workoutHistory.clientHeight >=
            workoutHistory.scrollHeight - 1;
    }

    if (workoutHistory && scrollTrainingHistoryButton) {

        workoutHistory.addEventListener(
            "scroll",
            updateTrainingHistoryScrollButton
        );

        scrollTrainingHistoryButton.addEventListener(
            "click",
            () => {
                workoutHistory.scrollBy({
                    top: workoutHistory.clientHeight,
                    behavior: "smooth"
                });
            }
        );
    }

    function deleteWorkout(id) {

        workouts = workouts.filter(
            workout => workout.id !== id
        );

        saveData();

        renderWorkouts();
        updateDashboard();
        updateProgressChart();
    }


    // ======================================
    // 11. FOOD CALORIE DATABASE
    // ======================================

    const foodDatabase = {

    apple: { calories: 95, unit: "piece", base: 1 },
    banana: { calories: 105, unit: "piece", base: 1 },
    rice: { calories: 130, unit: "g", base: 100 },
    roti: { calories: 100, unit: "piece", base: 1 },
    bread: { calories: 80, unit: "slice", base: 1 },
    milk: { calories: 150, unit: "ml", base: 100 },
    egg: { calories: 78, unit: "piece", base: 1 },
    paneer: { calories: 265, unit: "g", base: 100 },
    dal: { calories: 160, unit: "g", base: 100 }
};


// ======================================
// FOOD QUANTITY UNIT
// ======================================

const foodQuantityLabel = document.getElementById(
    "foodQuantityLabel"
);

const foodQuantityHint = document.getElementById(
    "foodQuantityHint"
);

foodName?.addEventListener("change", () => {

    const selectedFood = foodDatabase[foodName.value];

    if (!selectedFood) {

        foodQuantityLabel.textContent = "Quantity";

        foodQuantity.placeholder = "Enter quantity";

        foodQuantityHint.textContent =
            "Select a food item to see the quantity unit.";

        return;
    }

    const unit = selectedFood.unit;

    foodQuantityLabel.textContent = `Quantity (${unit})`;

    foodQuantity.placeholder = `Enter quantity in ${unit}`;

    foodQuantityHint.textContent = `Enter quantity in ${unit}.`;
});

    // ======================================
    // 12. ADD FOOD
    // ======================================

    calorieForm?.addEventListener("submit", event => {

        event.preventDefault();

        const name = foodName.value;

        const quantity = Number(
            foodQuantity.value
        );

        if (
            !(name in foodDatabase) ||
            !Number.isFinite(quantity) ||
            quantity < 0
        ) {

            alert(
                "Please select food and enter a valid quantity."
            );

            return;
        }

        const food = {

            id: generateId(),
            name: name,
            quantity: quantity,
            unit: foodDatabase[name].unit,
            calories: Math.round((foodDatabase[name].calories * quantity) /foodDatabase[name].base),
            date: getToday()
        };

        foods.push(food);

        saveData();

        calorieForm.reset();
        foodName.dispatchEvent(new Event("change"));

        renderFoods();
        updateDashboard();
    });


    // ======================================
    // 13. FOOD HISTORY
    // ======================================

    function renderFoods() {

        if (!foodHistory) return;

        foodHistory.innerHTML = "";

        const todayFoods = [...foods]
            .reverse()
            .filter(food =>
                food.date === getToday()
            );

        if (todayFoods.length === 0) {

            foodHistory.innerHTML = `
                <p class="empty-message">
                    No food added today.
                </p>
            `;

            return;
        }

        todayFoods.forEach(food => {

            const item = document.createElement("div");

            item.className =
                "history-item food-item";

            const displayName =
                food.name.charAt(0).toUpperCase() +
                food.name.slice(1);

            item.innerHTML = `

                <div class="history-info">

                    <h3>
                        ${escapeHTML(displayName)}
                    </h3>

                    <p>
                        Quantity: ${food.quantity}
                    </p>

                    <span>
                        ${food.calories} kcal
                    </span>

                </div>

                <button
                    type="button"
                    class="delete-btn delete-button"
                    aria-label="Delete food"
                >
                    Delete
                </button>
            `;

            item.querySelector("button")
                .addEventListener("click", () => {

                    deleteFood(food.id);
                });

            foodHistory.appendChild(item);
        });
    }

    function deleteFood(id) {

        foods = foods.filter(
            food => food.id !== id
        );

        saveData();

        renderFoods();
        updateDashboard();
    }


    // ======================================
    // 14. TODAY'S WORKOUT SNAPSHOT
    // ======================================

    function renderTodaySnapshot(todayWorkouts) {

        const namesContainer =
            document.getElementById("todayWorkoutNames");

        const minutesContainer =
            document.getElementById("todayWorkoutMinutes");

        const caloriesContainer =
            document.getElementById("todayWorkoutCalories");

        if (
            !namesContainer ||
            !minutesContainer ||
            !caloriesContainer
        ) return;

        namesContainer.innerHTML = "";
        minutesContainer.innerHTML = "";
        caloriesContainer.innerHTML = "";

        if (todayWorkouts.length === 0) {

            namesContainer.innerHTML = `
                <p class="snapshot-empty">
                    No workouts yet today.
                </p>
            `;

            minutesContainer.innerHTML = `
                <p class="snapshot-empty">
                    Start your first activity today.
                </p>
            `;

            caloriesContainer.innerHTML = `
                <p class="snapshot-empty">
                    No calories recorded today.
                </p>
            `;

            return;
        }

        todayWorkouts.forEach(workout => {

            const name = escapeHTML(workout.name);

            const duration = Number(
                workout.duration
            );

            const calories = Number(
                workout.calories
            );

            namesContainer.insertAdjacentHTML(
                "beforeend",
                `
                <div class="snapshot-row">
                    <span>${name}</span>
                </div>
                `
            );

            minutesContainer.insertAdjacentHTML(
                "beforeend",
                `
                <div class="snapshot-row">
                    <span>${name}</span>
                    <strong>${duration} min</strong>
                </div>
                `
            );

            caloriesContainer.insertAdjacentHTML(
                "beforeend",
                `
                <div class="snapshot-row">
                    <span>${name}</span>
                    <strong>${calories} kcal</strong>
                </div>
                `
            );
        });
    }


    // ======================================
    // 15. DASHBOARD STATISTICS
    // ======================================

    function updateDashboard() {

        const todayWorkouts = workouts.filter(
            workout => workout.date === getToday()
        );

        const workoutCount =
            todayWorkouts.length;

        const minutes = todayWorkouts.reduce(
            (total, workout) =>
                total + Number(workout.duration),
            0
        );

        const calories = todayWorkouts.reduce(
            (total, workout) =>
                total + Number(workout.calories),
            0
        );

        setText(totalWorkouts, workoutCount);

        setText(totalMinutes, minutes);

        setText(totalCalories, calories);

        renderTodaySnapshot(todayWorkouts);

        const todayCalories = foods
            .filter(food =>
                food.date === getToday()
            )
            .reduce(
                (total, food) =>
                    total + Number(food.calories),
                0
            );

        setText(
            dailyCalories,
            `${todayCalories} kcal`
        );

        renderRecentWorkouts();

        renderPreviousWorkouts();

        updateWeeklyChart();
    }


    // ======================================
    // 16. CHART THEME
    // ======================================

    const chartColors = {

        primary: "#D9F542",
        secondary: "#EAF5B5",
        text: "#94A3B8",
        grid: "#334155"
    };

    function chartOptions() {

        return {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    display: false
                }
            },

            scales: {

                x: {

                    ticks: {
                        color: chartColors.text
                    },

                    grid: {
                        display: false
                    }
                },

                y: {

                    beginAtZero: true,

                    ticks: {
                        color: chartColors.text
                    },

                    grid: {
                        color: chartColors.grid
                    }
                }
            }
        };
    }


    // ======================================
    // 17. WEEKLY ACTIVITY CHART
    // ======================================

    function updateWeeklyChart() {

        const canvas =
            document.getElementById("weeklyChart");

        if (!canvas ||
            typeof Chart === "undefined") return;

        const labels = [];

        const values = [];

        for (let i = 6; i >= 0; i--) {

            const date = new Date();

            date.setDate(date.getDate() - i);

            const key = getDateKey(date);

            labels.push(
                date.toLocaleDateString("en-US", {
                    weekday: "short"
                })
            );

            const minutes = workouts
                .filter(workout =>
                    workout.date === key
                )
                .reduce(
                    (total, workout) =>
                        total + Number(workout.duration),
                    0
                );

            values.push(minutes);
        }

        if (weeklyChart) {

            weeklyChart.data.labels = labels;

            weeklyChart.data.datasets[0].data =
                values;

            weeklyChart.update();

            return;
        }

        weeklyChart = new Chart(canvas, {

            type: "bar",

            data: {

                labels: labels,

                datasets: [

                    {

                        label: "Workout Minutes",

                        data: values,

                        backgroundColor:
                            chartColors.primary,

                        borderRadius: 8,

                        maxBarThickness: 35
                    }
                ]
            },

            options: chartOptions()
        });
    }


    // ======================================
    // 18. PROGRESS CHART
    // ======================================

    function updateProgressChart() {

        const canvas =
            document.getElementById("progressChart");

        if (!canvas ||
            typeof Chart === "undefined") return;

        const filter =
            chartFilter?.value.toLowerCase() ||
            "weekly";
        const isCalories = filter === "calories";
        const metric = isCalories ? "calories" : "duration";
        const metricLabel = isCalories
            ? "Calories Burned (kcal)"
            : "Workout Duration (minutes)";

        let days = 7;

        if (
            filter.includes("month") ||
            filter.includes("30")
        ) {

            days = 30;

        } else if (filter.includes("14")) {

            days = 14;
        }

        const labels = [];

        const values = [];

        for (let i = days - 1; i >= 0; i--) {

            const date = new Date();

            date.setDate(date.getDate() - i);

            const key = getDateKey(date);

            labels.push(
                date.toLocaleDateString("en-IN", {

                    day: "numeric",
                    month: "short"
                })
            );

            const total = workouts
                .filter(workout =>
                    workout.date === key
                )
                .reduce(
                    (total, workout) =>
                        total + Number(workout[metric]),
                    0
                );

            values.push(total);
        }

        if (progressChart) {

            progressChart.data.labels =
                labels;

            progressChart.data.datasets[0].label =
                isCalories ? "Calories Burned" : "Workout Minutes";

            progressChart.data.datasets[0].data =
                values;

            progressChart.options.scales.y.title.text =
                metricLabel;

            progressChart.update();

            return;
        }

        const options = chartOptions();

        options.scales.y.title = {
            display: true,
            text: metricLabel,
            color: chartColors.text
        };

        options.elements = {

            line: {
                tension: 0.4
            },

            point: {
                radius: 4,
                hoverRadius: 6
            }
        };

        progressChart = new Chart(canvas, {

            type: "line",

            data: {

                labels: labels,

                datasets: [

                    {

                        label: isCalories
                            ? "Calories Burned"
                            : "Workout Minutes",

                        data: values,

                        borderColor:
                            chartColors.primary,

                        backgroundColor:
                            "rgba(217, 245, 66, 0.12)",

                        fill: true,

                        tension: 0.4,

                        pointBackgroundColor:
                            chartColors.primary
                    }
                ]
            },

            options: options
        });
    }

    chartFilter?.addEventListener(
        "change",
        updateProgressChart
    );


    // ======================================
    // 19. INITIALIZE APPLICATION
    // ======================================

    function initializeApp() {

        renderWorkouts();

        renderFoods();

        updateDashboard();

        updateProgressChart();

        console.log(
            "FitTrack initialized successfully!"
        );
    }


    // Refresh data when returning to page

    document.addEventListener(
        "visibilitychange",
        () => {

            if (!document.hidden) {

                renderWorkouts();

                renderFoods();

                updateDashboard();

                updateProgressChart();
            }
        }
    );


    // Check for a new calendar day

    let lastDate = getToday();

    setInterval(() => {

        const currentDate = getToday();

        if (currentDate !== lastDate) {

            lastDate = currentDate;

            renderWorkouts();

            renderFoods();

            updateDashboard();

            updateProgressChart();
        }

    }, 60000);


    initializeApp();

});