import { Difficulty } from "./types";

export interface QuestionBank {
  title: string;
  description: string;
  difficulty: Difficulty;
  category: string;
  starterCode: string;
  testCases: string;
  followUps: string[];
}

export const codingQuestions: QuestionBank[] = [
  {
    title: "Two Sum",
    description:
      "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.",
    difficulty: "easy",
    category: "Arrays & Hash Maps",
    starterCode: `def two_sum(nums, target):
    # Write your solution here
    pass

# Test
print(two_sum([2, 7, 11, 15], 9))  # Expected: [0, 1]
print(two_sum([3, 2, 4], 6))        # Expected: [1, 2]`,
    testCases: `assert two_sum([2, 7, 11, 15], 9) == [0, 1]
assert two_sum([3, 2, 4], 6) == [1, 2]
assert two_sum([3, 3], 6) == [0, 1]`,
    followUps: [
      "What is the time complexity of your solution?",
      "Can you solve it in O(n) time?",
      "What if the array was sorted? Could you use a different approach?",
      "How would you handle the case where there are multiple valid pairs?",
    ],
  },
  {
    title: "Longest Substring Without Repeating Characters",
    description:
      "Given a string s, find the length of the longest substring without repeating characters.",
    difficulty: "medium",
    category: "Sliding Window",
    starterCode: `def length_of_longest_substring(s):
    # Write your solution here
    pass

# Test
print(length_of_longest_substring("abcabcbb"))  # Expected: 3
print(length_of_longest_substring("bbbbb"))      # Expected: 1
print(length_of_longest_substring("pwwkew"))     # Expected: 3`,
    testCases: `assert length_of_longest_substring("abcabcbb") == 3
assert length_of_longest_substring("bbbbb") == 1
assert length_of_longest_substring("pwwkew") == 3
assert length_of_longest_substring("") == 0`,
    followUps: [
      "Walk me through your approach step by step.",
      "What data structure are you using and why?",
      "What's the time and space complexity?",
      "How does the sliding window technique work here?",
    ],
  },
  {
    title: "LRU Cache",
    description:
      "Design a data structure that follows the constraints of a Least Recently Used (LRU) cache. Implement the LRUCache class with get(key) and put(key, value) methods. Both should run in O(1) average time.",
    difficulty: "medium",
    category: "Design",
    starterCode: `class LRUCache:
    def __init__(self, capacity):
        # Initialize your data structure here
        pass

    def get(self, key):
        # Return the value if key exists, otherwise return -1
        pass

    def put(self, key, value):
        # Update or insert the value. Evict LRU item if at capacity.
        pass

# Test
cache = LRUCache(2)
cache.put(1, 1)
cache.put(2, 2)
print(cache.get(1))    # Expected: 1
cache.put(3, 3)         # Evicts key 2
print(cache.get(2))    # Expected: -1
cache.put(4, 4)         # Evicts key 1
print(cache.get(1))    # Expected: -1
print(cache.get(3))    # Expected: 3
print(cache.get(4))    # Expected: 4`,
    testCases: `cache = LRUCache(2)
cache.put(1, 1)
cache.put(2, 2)
assert cache.get(1) == 1
cache.put(3, 3)
assert cache.get(2) == -1`,
    followUps: [
      "Why did you choose this data structure combination?",
      "Can you explain how you achieve O(1) for both operations?",
      "How would you make this thread-safe?",
      "What happens in a distributed system? How would you scale this?",
    ],
  },
  {
    title: "Merge K Sorted Lists",
    description:
      "You are given an array of k linked-lists, each sorted in ascending order. Merge all the linked-lists into one sorted linked-list and return it.",
    difficulty: "hard",
    category: "Heaps & Linked Lists",
    starterCode: `import heapq

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def merge_k_lists(lists):
    # Write your solution here
    pass

# Helper to create linked list from array
def create_list(arr):
    if not arr:
        return None
    head = ListNode(arr[0])
    curr = head
    for val in arr[1:]:
        curr.next = ListNode(val)
        curr = curr.next
    return head

# Helper to convert linked list to array
def to_array(head):
    result = []
    while head:
        result.append(head.val)
        head = head.next
    return result

# Test
lists = [create_list([1,4,5]), create_list([1,3,4]), create_list([2,6])]
print(to_array(merge_k_lists(lists)))  # Expected: [1,1,2,3,4,4,5,6]`,
    testCases: `lists = [create_list([1,4,5]), create_list([1,3,4]), create_list([2,6])]
assert to_array(merge_k_lists(lists)) == [1,1,2,3,4,4,5,6]`,
    followUps: [
      "What's the time complexity of your solution?",
      "Why use a heap here instead of other approaches?",
      "Could you solve this using divide and conquer?",
      "How would you handle this if the lists were too large to fit in memory?",
    ],
  },
  {
    title: "Word Ladder",
    description:
      'Given two words (beginWord and endWord), and a dictionary word list, find the length of the shortest transformation sequence from beginWord to endWord, such that only one letter can be changed at a time, and each transformed word must exist in the word list. Return 0 if no such transformation sequence exists.',
    difficulty: "hard",
    category: "BFS & Graphs",
    starterCode: `from collections import deque

def ladder_length(begin_word, end_word, word_list):
    # Write your solution here
    pass

# Test
print(ladder_length("hit", "cog", ["hot","dot","dog","lot","log","cog"]))  # Expected: 5
print(ladder_length("hit", "cog", ["hot","dot","dog","lot","log"]))        # Expected: 0`,
    testCases: `assert ladder_length("hit", "cog", ["hot","dot","dog","lot","log","cog"]) == 5
assert ladder_length("hit", "cog", ["hot","dot","dog","lot","log"]) == 0`,
    followUps: [
      "Why did you choose BFS over DFS?",
      "What's the time complexity? Can you break it down?",
      "How would you optimize this for very large word lists?",
      "Could you also return the actual transformation path?",
    ],
  },
];

export const behavioralQuestions = [
  "Tell me about a time you had to make a difficult technical decision with incomplete information.",
  "Describe a situation where you disagreed with a teammate about a technical approach. How did you resolve it?",
  "Tell me about the most challenging bug you've ever debugged. Walk me through your process.",
  "Describe a project where you had to learn a new technology quickly. How did you approach it?",
  "Tell me about a time you had to balance technical debt against shipping features.",
  "How do you approach code reviews? Tell me about a time your feedback significantly improved a codebase.",
];

export function getQuestionsByDifficulty(difficulty: Difficulty): QuestionBank[] {
  if (difficulty === "easy") return codingQuestions.filter((q) => q.difficulty === "easy");
  if (difficulty === "medium")
    return codingQuestions.filter((q) => q.difficulty === "easy" || q.difficulty === "medium");
  return codingQuestions;
}
