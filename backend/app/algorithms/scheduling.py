"""Graph Coloring for conflict-free doctor scheduling and Priority Queue implementation"""

from typing import List, Dict, Set, Tuple
import heapq
from enum import Enum


class DoctorScheduler:
    """Graph Coloring algorithm for conflict-free scheduling"""

    def __init__(self, doctors: List[Dict]):
        """
        Initialize scheduler
        
        Args:
            doctors: List of doctor dicts with specialties
        """
        self.doctors = doctors
        self.graph: Dict[int, Set[int]] = {i: set() for i in range(len(doctors))}
        self.colors: Dict[int, int] = {}
        self.shifts = ['morning', 'afternoon', 'night']

    def add_conflict(self, doctor1_idx: int, doctor2_idx: int):
        """Add conflict edge between doctors"""
        self.graph[doctor1_idx].add(doctor2_idx)
        self.graph[doctor2_idx].add(doctor1_idx)

    def can_color(self, node: int, color: int) -> bool:
        """Check if node can be colored with given color"""
        for neighbor in self.graph[node]:
            if neighbor in self.colors and self.colors[neighbor] == color:
                return False
        return True

    def greedy_coloring(self) -> Dict[int, str]:
        """
        Greedy graph coloring algorithm for scheduling
        
        Returns:
            Dictionary mapping doctor index to shift
        """
        self.colors = {}
        
        # Assign first color to first doctor
        self.colors[0] = 0
        
        # Track available colors for each node
        available = [False] * len(self.doctors)
        
        # Assign colors to remaining doctors
        for node in range(1, len(self.doctors)):
            # Mark colors of adjacent nodes as unavailable
            for neighbor in self.graph[node]:
                if neighbor in self.colors:
                    available[self.colors[neighbor]] = True
            
            # Find first available color
            color = 0
            while available[color]:
                color += 1
            
            self.colors[node] = color
            
            # Reset available array
            available = [False] * len(self.doctors)
        
        # Convert colors to shifts
        schedule = {}
        for doctor_idx, color in self.colors.items():
            shift_idx = color % len(self.shifts)
            schedule[self.doctors[doctor_idx]['id']] = self.shifts[shift_idx]
        
        return schedule

    @staticmethod
    def detect_conflicts(doctors: List[Dict]) -> Set[Tuple[int, int]]:
        """
        Detect scheduling conflicts
        
        Args:
            doctors: List of doctors with shift info
            
        Returns:
            Set of conflicting doctor pairs
        """
        conflicts = set()
        
        for i in range(len(doctors)):
            for j in range(i + 1, len(doctors)):
                # Conflict if both work same shift and same specialty unavailable
                if (doctors[i].get('shift') == doctors[j].get('shift') and
                    doctors[i].get('specialty') == doctors[j].get('specialty')):
                    conflicts.add((doctors[i]['id'], doctors[j]['id']))
        
        return conflicts


class EmergencyPriorityQueue:
    """Priority Queue for emergency management"""

    class Priority(Enum):
        CRITICAL = 5
        HIGH = 4
        MEDIUM = 3
        LOW = 2

    def __init__(self):
        self.heap = []
        self.counter = 0  # Tiebreaker

    def push(self, emergency: Dict) -> None:
        """
        Push emergency to queue
        
        Args:
            emergency: Emergency dict with severity level
        """
        severity = emergency.get('severity', 'low').upper()
        priority = self.Priority[severity].value
        
        # Use counter for FIFO when priorities are equal
        heapq.heappush(self.heap, (-priority, self.counter, emergency))
        self.counter += 1

    def pop(self) -> Dict:
        """
        Pop highest priority emergency
        
        Returns:
            Emergency dict
        """
        if self.heap:
            _, _, emergency = heapq.heappop(self.heap)
            return emergency
        return None

    def peek(self) -> Dict:
        """
        Peek at highest priority emergency without removing
        
        Returns:
            Emergency dict
        """
        if self.heap:
            _, _, emergency = self.heap[0]
            return emergency
        return None

    def size(self) -> int:
        """Get queue size"""
        return len(self.heap)

    def is_empty(self) -> bool:
        """Check if queue is empty"""
        return len(self.heap) == 0

    def get_all_by_priority(self) -> List[Dict]:
        """
        Get all emergencies sorted by priority
        
        Returns:
            List of emergencies sorted by priority
        """
        sorted_heap = sorted(self.heap, key=lambda x: x[0])
        return [emergency for _, _, emergency in sorted_heap]


class TimeSlotScheduler:
    """Allocate time slots for patient appointments"""

    @staticmethod
    def find_available_slots(doctor_id: int, bookings: List[Dict],
                            working_hours: Tuple[int, int] = (9, 17),
                            slot_duration: int = 30) -> List[Tuple[int, int]]:
        """
        Find available time slots for a doctor
        
        Args:
            doctor_id: Doctor ID
            bookings: List of booking dicts with start/end times
            working_hours: (start_hour, end_hour) in 24-hour format
            slot_duration: Duration of each slot in minutes
            
        Returns:
            List of (start_time, end_time) tuples as timestamps
        """
        start_hour, end_hour = working_hours
        available_slots = []
        
        # Create time grid in minutes
        current_time = start_hour * 60
        end_time = end_hour * 60
        
        doctor_bookings = [b for b in bookings if b['doctor_id'] == doctor_id]
        
        while current_time < end_time:
            slot_end = current_time + slot_duration
            
            # Check if slot conflicts with any booking
            is_available = True
            for booking in doctor_bookings:
                booking_start = booking['start_time']
                booking_end = booking['end_time']
                
                # Check overlap
                if not (slot_end <= booking_start or current_time >= booking_end):
                    is_available = False
                    break
            
            if is_available and slot_end <= end_time:
                available_slots.append((current_time, slot_end))
            
            current_time += slot_duration
        
        return available_slots
