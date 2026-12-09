+++
date = '2026-12-09T09:12:00+00:00'
draft = false
title = 'Solving a reality TV show with maths'
+++
> **TL;DR:** I solve the dating show *Are You The One?* by filtering 36 million possible pairings against the clues of each episode. Explore the [plots for all 13 German seasons](/ayto/) or the [code](https://github.com/proxophy/aytogermany).

## Intro

Many think reality TV shows are there to turn your brain off while watching and might even make the viewer dumber. While I can't really contradict that, there is one dating/game show called *Are You The One?* where you can use maths to solve the show. *Are You The One?*, short AYTO, was originally developed by MTV in the USA in 2014 and has multiple international shows, including a German version by RTL I'll focus on.

## Show Premise

The premise of the show is the following: We have 20 contestants, ten women and ten men who are paired into ten opposite-sex pairs called "perfect matches" according to some matchmaking by "experts" from the show's producers. If they succeed in finding all these matches, they win a prize, in the German version it's about €10,000 per person.

There are two ways to gain information: First, there are "match boxes" or "truth booths", where the group can test for a couple if they're a perfect match or the opposite, a "No-Match". Second, there are "matching nights", where the contestants match up in ten pairs and then they learn how many of these matches are the perfect matches, but they won't know which ones. The number of correct matches is called "lights". There are ten match boxes and ten matching nights in the whole show, each episode has a match box and a matching night. In the 10th matching night they have to find all ten perfect matches / have ten lights to win the prize money. To make the whole thing more difficult, the production sends in an 11th woman or an 11th man after some episodes, who will be the second match or the "double match" for a person.

## How to solve it

Now I've explained the rules, let's get to the mathematical/programming side of it. Finding the perfect matches can be seen as finding the right permutation of one gender group while fixing the other gender group to an order. There are many other puzzles of this type, for example Mastermind, where you have to find a random sequence by guessing an order of colors and getting information back: black pins for correct position and white pins for correct colors. The lights of a matching night are analoguous to the number of black pins. White pins do not matter, since we know each person appears exactly one time in the solution, so we know the "colors".
It has been shown that a version of Mastermind with $n$ pegs and two colors is NP-complete, since a 1-in-3-SAT problem can be represented it. My guess is that the AYTO-Problem is also NP-complete, so that is why a brute forcing approach is needed.   

Since we want to find a permutation, we have $n!$ possibilities for $n$ men and $n$ women, if we don't consider the double match. For $n=10$, we have $10!=3{,}628{,}800$ or over three million possibilities at the start. By adding the double match we multiply by $n$ again, because the person can match with all $n$ people of the other gender, which gives $10\cdot 10!= 36{,}288{,}000$ possibilities.

Let's call these possibilities the candidate solutions. Now we want to find all candidate solutions that match the information we get from the matching nights and match boxes: First we filter out the candidates where for a specific matching night, the correct number of pairs would not be the same as the number of lights we got. Second, the candidates must include the perfect matches we found in the match boxes and they cannot contain any no matches from the matchboxes.

An interesting insight into the solution is how often a pair appears in the candidate solutions, we can write the probability for the pair $P(l,r) = |\{c \in C : (l,r) \in c\}| / |C|$. If it appears in every solution or in no solution we found a new perfect match ($P(l,r)=1$) or a new no-match ($P(l,r)=0$), respectively, which was not revealed yet by the show.

## An example: AYTO German - Season 1

Let's visualize this with data from the first season of RTL's AYTO, which you can find [here](/ayto/normalo2020) with descriptions in German. In the first night, they match up in these pairs:

| Aline | Ivana   | Kathi | Laura  | Luisa | Madleine | Melissa | Michelle | Nadine | Sabrina |
| ----- | ------- | ----- | ------ | ----- | -------- | ------- | -------- | ------ | ------- |
| Kevin | Juliano | René | Ferhat | Axel  | Laurin   | Dominic | Mo       | Elisha | Aleks   |

They get exactly one light, which means exactly one of those pairs is a perfect match. Hence we kick out all candidate solutions that contain zero or more than one of those matches.

In the second episode they find out the result of the second match box, which reveals the pair Melissa & Dominic as a no match, which were a pair in the first night. This means we kick out all candidate solutions with those two as a pair. Then we have the second matching night, where we have two lights, so all candidates solution have to have two pairs in common with the pairs of the matching night.
In the third episode the first perfect match is found: Aline & Mo. This means we only keep the candidate solutions that contain this pair.

We repeat this for each matching night and match box and after eight episodes containing eight match boxes and eight matching nights there is only one solution left.

Here's an overview of how many candidate solutions are left after each episode, which shows that at least mathematically, the problem is solvable in ten matching nights, they even could have know the solution early in episode 8. 

|Episode| 1        | 2       | 3      | 4     | 5    | 6  | 7  | 8 | 9 | 10 |
| --| -------- | ------- | ------ | ----- | ---- | -- | -- | - | - | -- |
| **#Solutions**| 12014640 | 2029330 | 150138 | 13568 | 1152 | 75 | 15 | 1 | 1 | 1  |

## Optimizations

While implementing this, you find out quickly that filtering over all 36 million possible solutions that each are a set of tuples is slow and memory heavy. There are two major ideas that speed up the whole procedure a lot:

1. Tighten the solution space by first generating partial solutions from the information of the matching night: For each matching night, if you have $x$ lights, choose $x$ pairs and declare them as perfect matches and the other $10-x$ pairs as No-Matches. Repeat this for each matching night and then merge all the pairs. This is done iteratively and many of these partial solutions can conflict are then discarded. For each night you have at most $\binom{10}{5}=252$ subsets. In the end you have a set of partial solution that should have the correct amounts of lights for each night. This set is usually a lot smaller than the 36 million possible solutions. For each set, you have to add all permutations for the rest of the candidates, keeping in mind the perfect and no matches you set. 
With this generation you are guaranteed to have the correct number of lights for every night and the solutions generated from the different partial solutions cannot overlap.
2. Instead of representing the solution as a set of pairs of strings for the name, encode the pairs in a big int. There are $10\cdot 11=110$ possible pairs, and the $11\cdot l + r$ bit represents if the pair $(l,r)$ is in the solution. With this, the heavily used union (e.g. for merging solutions) and intersections (e.g. for counting the number of lights) are much cheaper, plus the ints use less memory than a set of tuples.


## Closing remarks

You can look at the data plots for [all 13 RTL seasons](/ayto/). They include the probability plots for the pairs, plus the information from the matching nights and match boxes.

I'll get into more detail for the optimizations and how I tested everything in future posts, so stay tuned.

You can find the [code on Github](https://github.com/proxophy/aytogermany).

You can find me on Discord and other platforms under the same username.
