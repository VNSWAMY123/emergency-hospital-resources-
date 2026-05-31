"""Bipartite matching for resource allocation"""

from typing import List, Dict, Tuple, Set, Optional


class BipartiteMatching:
    """Bipartite matching algorithm for optimal resource allocation"""

    def __init__(self, patients: List[int], resources: List[int]):
        """
        Initialize bipartite graph
        
        Args:
            patients: List of patient IDs
            resources: List of resource IDs (ambulances, beds, doctors)
        """
        self.patients = patients
        self.resources = resources
        self.graph: Dict[int, List[int]] = {p: [] for p in patients}
        self.match_patient: Dict[int, Optional[int]] = {p: None for p in patients}
        self.match_resource: Dict[int, Optional[int]] = {r: None for r in resources}

    def add_edge(self, patient_id: int, resource_id: int):
        """Add edge between patient and resource"""
        if patient_id in self.graph:
            self.graph[patient_id].append(resource_id)

    def dfs(self, patient_id: int, visited: Set[int]) -> bool:
        """DFS for finding augmenting path"""
        for resource_id in self.graph[patient_id]:
            if resource_id not in visited:
                visited.add(resource_id)
                
                if (self.match_resource[resource_id] is None or
            self.dfs(self.match_resource[resource_id], visited)):
                    self.match_patient[patient_id] = resource_id
                    self.match_resource[resource_id] = patient_id
                    return True
        
        return False

    def maximum_matching(self) -> Dict[int, int]:
        """
        Find maximum bipartite matching using Hungarian algorithm
        
        Returns:
            Dictionary mapping patient IDs to resource IDs
        """
        matching_count = 0
        
        for patient_id in self.patients:
            visited = set()
            if self.dfs(patient_id, visited):
                matching_count += 1
        
        return {p: r for p, r in self.match_patient.items() if r is not None}


class HospitalResourceAllocation:
    """Allocate patients to hospitals, doctors, and beds"""

    @staticmethod
    def allocate_ambulance(emergency_id: int, available_ambulances: List[Dict],
                          incident_lat: float, incident_lon: float) -> Optional[int]:
        """
        Allocate nearest available ambulance
        
        Args:
            emergency_id: Emergency ID
            available_ambulances: List of available ambulance dicts
            incident_lat, incident_lon: Incident coordinates
            
        Returns:
            Ambulance ID or None
        """
        if not available_ambulances:
            return None
        
        def distance(amb):
            lat_diff = amb['latitude'] - incident_lat
            lon_diff = amb['longitude'] - incident_lon
            return (lat_diff ** 2 + lon_diff ** 2) ** 0.5
        
        nearest = min(available_ambulances, key=distance)
        return nearest['id']

    @staticmethod
    def allocate_hospital(
        emergency_id: int,
        severity: str,
        incident_lat: float,
        incident_lon: float,
        required_specialty: str,
        hospitals: List[Dict],
    ) -> Optional[int]:
        """
        Allocate a *nearest appropriate* hospital.

        Args:
            emergency_id: Emergency ID (unused – kept for signature compatibility)
            severity: Severity level (critical, high, medium, low)
            incident_lat / incident_lon: Location of the incident
            required_specialty: Doctor specialty needed for this emergency
            hospitals: List of dicts, each containing:
                - id, lat, lon
                - available_icu_beds, available_general_beds
                - doctors_by_specialty (Dict[str, int])

        Returns:
            Hospital ID or None
        """
        if not hospitals:
            return None

        # ---------- helpers ----------
        def euclidean_dist(h: Dict) -> float:
            return ((h["lat"] - incident_lat) ** 2 + (h["lon"] - incident_lon) ** 2) ** 0.5

        # ---------- 1️⃣  critical ----------
        if severity == "critical":
            # Strict requirement: at least one bed (prefer ICU) + doctor of required specialty
            viable_icu = [
                h for h in hospitals
                if h["available_icu_beds"] >= 1
                and h["doctors_by_specialty"].get(required_specialty, 0) >= 1
            ]
            if viable_icu:
                return min(viable_icu, key=euclidean_dist)["id"]

            viable_gen = [
                h for h in hospitals
                if (h["available_icu_beds"] >= 1 or h["available_general_beds"] >= 1)
                and h["doctors_by_specialty"].get(required_specialty, 0) >= 1
            ]
            if viable_gen:
                return min(viable_gen, key=euclidean_dist)["id"]

            # If still none, fall back to generic scoring (below)

        # ---------- 2️⃣  generic scoring (high, medium, low) ----------
        # Normalise values for a balanced blend
        max_dist = max(euclidean_dist(h) for h in hospitals) or 1.0
        max_icu = max(h["available_icu_beds"] for h in hospitals) or 1
        max_gen = max(h["available_general_beds"] for h in hospitals) or 1
        max_docs = max(
            sum(h["doctors_by_specialty"].values()) for h in hospitals
        ) or 1

        def blended_score(h: Dict) -> float:
            # distance component – closer = higher score
            dist_score = 1 - (euclidean_dist(h) / max_dist)  # 0‑1

            # bed component – weight ICU higher for higher severity
            if severity == "high":
                bed_score = (
                    0.2 * (h["available_general_beds"] / max_gen)
                    + 0.8 * (h["available_icu_beds"] / max_icu)
                )
            elif severity == "medium":
                bed_score = (
                    0.6 * (h["available_general_beds"] / max_gen)
                    + 0.4 * (h["available_icu_beds"] / max_icu)
                )
            else:  # low severity
                bed_score = (
                    0.9 * (h["available_general_beds"] / max_gen)
                    + 0.1 * (h["available_icu_beds"] / max_icu)
                )

            # doctors component – total available doctors (any specialty)
            doc_score = sum(h["doctors_by_specialty"].values()) / max_docs

            # final weighted blend – distance vs resources
            if severity == "high":
                return 0.3 * dist_score + 0.5 * bed_score + 0.2 * doc_score
            elif severity == "medium":
                return 0.4 * dist_score + 0.4 * bed_score + 0.2 * doc_score
            else: # low
                return 0.5 * dist_score + 0.35 * bed_score + 0.15 * doc_score

        best = max(hospitals, key=blended_score)
        return best["id"]

    @staticmethod
    def allocate_doctor(patient_severity: str, specialty: str,
                       available_doctors: List[Dict]) -> Optional[int]:
        """
        Allocate doctor based on specialty and availability
        
        Args:
            patient_severity: Severity level
            specialty: Required specialty
            available_doctors: List of available doctor dicts
            
        Returns:
            Doctor ID or None
        """
        if not available_doctors:
            return None
        
        # First try to find matching specialty
        specialty_matches = [d for d in available_doctors if d['specialty'] == specialty]
        
        if specialty_matches:
            # Return doctor with least patients
            return min(specialty_matches, key=lambda d: d['current_patients'])['id']
        
        # Fallback to any available doctor
        return min(available_doctors, key=lambda d: d['current_patients'])['id']

    @staticmethod
    def allocate_bed(bed_type: str, available_beds: List[Dict]) -> Optional[int]:
        """
        Allocate bed based on type
        
        Args:
            bed_type: Type of bed (icu, general, isolation)
            available_beds: List of available bed dicts
            
        Returns:
            Bed ID or None
        """
        if not available_beds:
            return None
        
        # Try to allocate matching bed type
        matching_beds = [b for b in available_beds if b['bed_type'] == bed_type]
        
        if matching_beds:
            return matching_beds[0]['id']
        
        # Fallback to any available bed
        return available_beds[0]['id']
