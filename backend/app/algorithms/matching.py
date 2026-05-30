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
    def allocate_hospital(emergency_id: int, severity: str,
                         hospitals: List[Dict]) -> Optional[int]:
        """
        Allocate hospital based on severity and availability
        
        Args:
            emergency_id: Emergency ID
            severity: Severity level (critical, high, medium, low)
            hospitals: List of hospital dicts
            
        Returns:
            Hospital ID or None
        """
        if not hospitals:
            return None
        
        severity_scores = {
            'critical': 5,
            'high': 4,
            'medium': 3,
            'low': 2
        }
        
        # Filter hospitals with available resources
        suitable_hospitals = [
            h for h in hospitals
            if h['available_icu_beds'] > 0 or h['available_general_beds'] > 0
        ]
        
        if not suitable_hospitals:
            return hospitals[0]['id']  # Return any hospital if no suitable one
        
        # Prioritize by resource availability
        def priority_score(hospital):
            score = 0
            if severity_scores.get(severity, 1) >= 4:  # Critical/High
                score = hospital['available_icu_beds'] * 10 + hospital['available_doctors']
            else:
                score = hospital['available_general_beds'] + hospital['available_doctors'] * 2
            return score
        
        best_hospital = max(suitable_hospitals, key=priority_score)
        return best_hospital['id']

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
