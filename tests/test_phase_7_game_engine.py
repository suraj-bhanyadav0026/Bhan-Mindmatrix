"""
BHAN MINDMATRIX — Phase 7: Game Engine & Educational Mini-Games Test Suite
Verifies all 20 architectural, gameplay, telemetry, and backend requirements for Phase 7.
"""

import os
import unittest

WORKSPACE = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

def read_workspace_file(rel_path: str) -> str:
    path = os.path.join(WORKSPACE, rel_path)
    if not os.path.exists(path):
        return ""
    with open(path, "r", encoding="utf-8") as f:
        return f.read()

class TestPhase7GameEngine(unittest.TestCase):

    def test_01_game_engine_component_exists(self):
        """Verifies shared GameEngine runtime exists with HUD, timer, and attempt management."""
        engine_code = read_workspace_file("apps/web/src/components/game/GameEngine.tsx")
        self.assertTrue(len(engine_code) > 0, "GameEngine.tsx must exist")
        self.assertIn("GameEngine", engine_code, "Must export GameEngine component")
        self.assertIn("timerSeconds", engine_code, "GameEngine must maintain timer state")
        self.assertIn("streakCount", engine_code, "GameEngine must track streak count")

    def test_02_progressive_hint_system(self):
        """Verifies progressive 3-level hint drawer and viewing duration capture."""
        engine_code = read_workspace_file("apps/web/src/components/game/GameEngine.tsx")
        self.assertIn("activeHintLevel", engine_code, "Must track progressive hint level")
        self.assertIn("hintViewingStartRef", engine_code, "Must record hint viewing timestamp")
        self.assertIn("cumulativeHintMsRef", engine_code, "Must accumulate hint viewing duration")

    def test_03_disaggregated_timing_metrics(self):
        """Verifies timing disaggregation between initial response, active solving, idle, and hint time."""
        engine_code = read_workspace_file("apps/web/src/components/game/GameEngine.tsx")
        self.assertIn("initialResponseTimeMs", engine_code, "Must disaggregate initial response time")
        self.assertIn("activeInteractionTimeMs", engine_code, "Must disaggregate active interaction time")
        self.assertIn("idleDurationMs", engine_code, "Must calculate idle duration separately")
        self.assertIn("totalDurationMs", engine_code, "Must calculate total question duration")

    def test_04_session_lifecycle_and_pause(self):
        """Verifies pause and resume mechanics with frosted overlay and event tracking."""
        engine_code = read_workspace_file("apps/web/src/components/game/GameEngine.tsx")
        self.assertIn("isPaused", engine_code, "Must support pause/resume state")
        self.assertIn("Mission Paused", engine_code, "Must display pause overlay")
        self.assertIn("sessionCompleted", engine_code, "Must handle session completion lifecycle")

    def test_05_pattern_detective_game(self):
        """Verifies Game 1 (Pattern Detective) renders visual sequences and tile candidates."""
        game_code = read_workspace_file("apps/web/src/components/game/games/PatternDetective.tsx")
        self.assertTrue(len(game_code) > 0, "PatternDetective.tsx must exist")
        self.assertIn("sequence", game_code, "Must render pattern sequence")
        self.assertIn("options", game_code, "Must display candidate selection tiles")
        self.assertIn("handleSelectOption", game_code, "Must implement interactive option selection")

    def test_06_experiment_predictor_game(self):
        """Verifies Game 2 (Experiment Predictor) handles hypothesis formulation and simulations."""
        game_code = read_workspace_file("apps/web/src/components/game/games/ExperimentPredictor.tsx")
        self.assertTrue(len(game_code) > 0, "ExperimentPredictor.tsx must exist")
        self.assertIn("scenario", game_code, "Must present scientific situation")
        self.assertIn("hypothesisQuestion", game_code, "Must prompt for hypothesis")
        self.assertIn("options", game_code, "Must provide hypothesis options")

    def test_07_robot_maze_game(self):
        """Verifies Game 3 (Robot Maze) supports algorithmic command queues and grid execution."""
        game_code = read_workspace_file("apps/web/src/components/game/games/RobotMaze.tsx")
        self.assertTrue(len(game_code) > 0, "RobotMaze.tsx must exist")
        self.assertIn("commandQueue", game_code, "Must maintain command queue")
        self.assertIn("MOVE_FORWARD", game_code, "Must support MOVE_FORWARD command")
        self.assertIn("TURN_LEFT", game_code, "Must support TURN_LEFT command")
        self.assertIn("TURN_RIGHT", game_code, "Must support TURN_RIGHT command")

    def test_08_body_mapper_game(self):
        """Verifies Game 4 (Body Mapper) provides anatomical placement and organ descriptions."""
        game_code = read_workspace_file("apps/web/src/components/game/games/BodyMapper.tsx")
        self.assertTrue(len(game_code) > 0, "BodyMapper.tsx must exist")
        self.assertIn("placedParts", game_code, "Must track organ placement")
        self.assertIn("anatomyTargets", game_code, "Must define anatomical target regions")
        self.assertIn("targetSystem", game_code, "Must display target organ system")

    def test_09_map_navigator_game(self):
        """Verifies Game 5 (Map Navigator) handles compass direction routes and coordinate waypoints."""
        game_code = read_workspace_file("apps/web/src/components/game/games/MapNavigator.tsx")
        self.assertTrue(len(game_code) > 0, "MapNavigator.tsx must exist")
        self.assertIn("origin", game_code, "Must specify origin waypoint")
        self.assertIn("destination", game_code, "Must specify destination waypoint")
        self.assertIn("instructions", game_code, "Must display compass instructions")

    def test_10_tangram_quest_game(self):
        """Verifies Game 6 (Tangram Quest) supports geometric rotation and spatial assembly."""
        game_code = read_workspace_file("apps/web/src/components/game/games/TangramQuest.tsx")
        self.assertTrue(len(game_code) > 0, "TangramQuest.tsx must exist")
        self.assertIn("pieceRotations", game_code, "Must track rotation state per piece")
        self.assertIn("handleRotate", game_code, "Must implement 90-degree incremental rotation")
        self.assertIn("shapesRequired", game_code, "Must load required tangram geometric shapes")

    def test_11_student_play_route(self):
        """Verifies dynamic play route /student/play/[slug] integrates engine with all 6 games."""
        play_code = read_workspace_file("apps/web/src/app/student/play/[slug]/page.tsx")
        self.assertTrue(len(play_code) > 0, "play/[slug]/page.tsx must exist")
        self.assertIn("pattern-detective", play_code, "Must route Pattern Detective")
        self.assertIn("experiment-predictor", play_code, "Must route Experiment Predictor")
        self.assertIn("robot-maze", play_code, "Must route Robot Maze")
        self.assertIn("body-mapper", play_code, "Must route Body Mapper")
        self.assertIn("map-navigator", play_code, "Must route Map Navigator")
        self.assertIn("tangram-quest", play_code, "Must route Tangram Quest")

    def test_12_backend_behaviour_event_model(self):
        """Verifies BehaviourEvent Mongoose model exists for micro-interaction event logging."""
        event_code = read_workspace_file("apps/server/src/models/BehaviourEvent.ts")
        index_code = read_workspace_file("apps/server/src/models/index.ts")
        self.assertTrue(len(event_code) > 0, "BehaviourEvent.ts must exist")
        self.assertIn("sessionId", event_code, "BehaviourEvent must index sessionId")
        self.assertIn("eventType", event_code, "BehaviourEvent must store eventType")
        self.assertIn("BehaviourEvent", index_code, "models/index.ts must export BehaviourEvent")

    def test_13_backend_game_controller_endpoints(self):
        """Verifies GameController implements session lifecycle, question loading, and telemetry batching."""
        ctrl_code = read_workspace_file("apps/server/src/controllers/gameController.ts")
        self.assertTrue(len(ctrl_code) > 0, "gameController.ts must exist")
        self.assertIn("getQuestions", ctrl_code, "Must implement getQuestions")
        self.assertIn("startSession", ctrl_code, "Must implement startSession")
        self.assertIn("submitAttempt", ctrl_code, "Must implement submitAttempt")
        self.assertIn("recordEvents", ctrl_code, "Must implement recordEvents")
        self.assertIn("completeSession", ctrl_code, "Must implement completeSession")

    def test_14_backend_game_routes_mounting(self):
        """Verifies game routes are mounted with authentication middleware."""
        routes_code = read_workspace_file("apps/server/src/routes/gameRoutes.ts")
        self.assertTrue(len(routes_code) > 0, "gameRoutes.ts must exist")
        self.assertIn("/:gameSlug/questions", routes_code, "Must expose questions endpoint")
        self.assertIn("/session/start", routes_code, "Must expose session start endpoint")
        self.assertIn("/session/:sessionId/attempt", routes_code, "Must expose attempt endpoint")
        self.assertIn("/session/:sessionId/events", routes_code, "Must expose telemetry events endpoint")
        self.assertIn("/session/:sessionId/complete", routes_code, "Must expose session completion endpoint")

    def test_15_calibrated_question_seed_banks(self):
        """Verifies shared package exports calibrated question seed banks across all 6 initial games."""
        const_code = read_workspace_file("packages/shared/src/constants.ts")
        self.assertIn("INITIAL_GAMES_QUESTION_SEEDS", const_code, "Must define INITIAL_GAMES_QUESTION_SEEDS")
        self.assertIn("pattern-detective", const_code, "Seed bank must include pattern-detective")
        self.assertIn("experiment-predictor", const_code, "Seed bank must include experiment-predictor")
        self.assertIn("robot-maze", const_code, "Seed bank must include robot-maze")
        self.assertIn("body-mapper", const_code, "Seed bank must include body-mapper")
        self.assertIn("map-navigator", const_code, "Seed bank must include map-navigator")
        self.assertIn("tangram-quest", const_code, "Seed bank must include tangram-quest")

    def test_16_extended_behavioral_event_types(self):
        """Verifies shared types define fine-grained micro-interaction events."""
        types_code = read_workspace_file("packages/shared/src/types.ts")
        self.assertIn("robot_movement_executed", types_code, "Must define robot_movement_executed event")
        self.assertIn("shape_rotated", types_code, "Must define shape_rotated event")
        self.assertIn("map_route_selected", types_code, "Must define map_route_selected event")
        self.assertIn("hint_viewed", types_code, "Must define hint_viewed event")

    def test_17_attempt_immutability_and_deduplication(self):
        """Verifies Attempt schema prevents duplicate attempt logging via compound unique index."""
        attempt_code = read_workspace_file("apps/server/src/models/Attempt.ts")
        self.assertIn("AttemptSchema.index({ sessionId: 1, questionId: 1, attemptNumber: 1 }, { unique: true })", attempt_code)

    def test_18_adaptive_difficulty_integration(self):
        """Verifies GameController feeds attempt history into AdaptiveService to adjust tiers."""
        ctrl_code = read_workspace_file("apps/server/src/controllers/gameController.ts")
        self.assertIn("AdaptiveService.evaluateDifficulty", ctrl_code, "Must call AdaptiveService")
        self.assertIn("AdaptiveDecision.create", ctrl_code, "Must record adaptive decision audit trail")

    def test_19_server_side_xp_reward_integrity(self):
        """Verifies XP rewards are calculated and credited on the server upon verified completion."""
        ctrl_code = read_workspace_file("apps/server/src/controllers/gameController.ts")
        self.assertIn("attemptNumber === 1 ? 50 : 25", ctrl_code, "Must award tier-differentiated XP")
        self.assertIn("$inc: { xpTotal:", ctrl_code, "Must increment verified student profile XP")

    def test_20_branding_and_non_diagnostic_hygiene(self):
        """Verifies official branding consistency and zero clinical diagnosis claims."""
        engine_code = read_workspace_file("apps/web/src/components/game/GameEngine.tsx")
        play_code = read_workspace_file("apps/web/src/app/student/play/[slug]/page.tsx")
        self.assertNotIn("diagnose", engine_code.lower(), "GameEngine must not make clinical diagnoses")
        self.assertNotIn("iq score", play_code.lower(), "Play route must not claim IQ scoring")

if __name__ == "__main__":
    unittest.main()
