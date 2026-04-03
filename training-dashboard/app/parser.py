from lxml import etree


WORKOUT_TYPE_MAP = {
    "HKWorkoutActivityTypeRunning": "Running",
    "HKWorkoutActivityTypeWalking": "Walking",
    "HKWorkoutActivityTypeCycling": "Cycling",
    "HKWorkoutActivityTypeSwimming": "Swimming",
    "HKWorkoutActivityTypeHiking": "Hiking",
    "HKWorkoutActivityTypeYoga": "Yoga",
    "HKWorkoutActivityTypeFunctionalStrengthTraining": "Strength Training",
    "HKWorkoutActivityTypeTraditionalStrengthTraining": "Strength Training",
    "HKWorkoutActivityTypeCrossTraining": "Cross Training",
    "HKWorkoutActivityTypeHighIntensityIntervalTraining": "HIIT",
    "HKWorkoutActivityTypeCoreTraining": "Core Training",
    "HKWorkoutActivityTypeElliptical": "Elliptical",
    "HKWorkoutActivityTypeRowing": "Rowing",
    "HKWorkoutActivityTypeStairClimbing": "Stair Climbing",
    "HKWorkoutActivityTypePilates": "Pilates",
    "HKWorkoutActivityTypeDance": "Dance",
    "HKWorkoutActivityTypeCooldown": "Cooldown",
    "HKWorkoutActivityTypeSocialDance": "Dance",
    "HKWorkoutActivityTypeMixedCardio": "Mixed Cardio",
}

STEP_TYPE = "HKQuantityTypeIdentifierStepCount"


def _safe_float(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def parse_health_export(filepath):
    """Parse Apple Health export.xml using iterparse for memory efficiency.

    Returns (workouts, steps) lists.
    """
    workouts = []
    steps = []

    context = etree.iterparse(filepath, events=("end",), tag=("Workout", "Record"))

    for event, elem in context:
        if elem.tag == "Workout":
            workout_type_raw = elem.get("workoutActivityType", "")
            workout_type = WORKOUT_TYPE_MAP.get(workout_type_raw, workout_type_raw)

            duration = _safe_float(elem.get("duration"))
            distance = None
            energy = None

            for stat in elem.iter("WorkoutStatistics"):
                stat_type = stat.get("type", "")
                if "DistanceWalkingRunning" in stat_type or "DistanceCycling" in stat_type:
                    distance = _safe_float(stat.get("sum"))
                elif "ActiveEnergyBurned" in stat_type:
                    energy = _safe_float(stat.get("sum"))

            workouts.append({
                "workout_type": workout_type,
                "source_name": elem.get("sourceName", ""),
                "start_date": elem.get("startDate", ""),
                "end_date": elem.get("endDate", ""),
                "duration_minutes": duration,
                "total_distance_km": distance,
                "total_energy_burned_kcal": energy,
                "creation_date": elem.get("creationDate", ""),
            })

        elif elem.tag == "Record":
            if elem.get("type") == STEP_TYPE:
                step_count = _safe_float(elem.get("value"))
                if step_count is not None:
                    steps.append({
                        "source_name": elem.get("sourceName", ""),
                        "start_date": elem.get("startDate", ""),
                        "end_date": elem.get("endDate", ""),
                        "step_count": int(step_count),
                        "creation_date": elem.get("creationDate", ""),
                    })

        elem.clear()
        while elem.getprevious() is not None:
            del elem.getparent()[0]

    return workouts, steps
