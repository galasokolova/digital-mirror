# Run from any directory after: gh auth login
# Personal Projects (v2) access may require: gh auth refresh -s project
$ErrorActionPreference = 'Stop'
$repo = 'galasokolova/digital-mirror'
$owner = 'galasokolova'
$projectNumber = 6

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    throw 'GitHub CLI (gh) is missing. Install it from https://cli.github.com/ and run gh auth login.'
}
& gh auth status
if ($LASTEXITCODE -ne 0) { throw 'Authenticate first with: gh auth login' }

$cards = @(
    @{
        Title = '[Installation] Add fullscreen intro video with SKIP'
        Priority = 'High'; Status = 'Todo'; Labels = 'enhancement'
        Body = @'
## Goal
Create a cinematic opening using `frontend/assets/video/final_video_fade.mp4`.

## Tasks
- Play intro fullscreen before showing the installation UI.
- Add a visible and keyboard-accessible `SKIP` button.
- Use the same clean transition to the metallic mask when the video ends or SKIP is pressed.
- Handle browser restrictions on autoplay with sound using a first visitor action.
- Keep intro logic in a dedicated component instead of adding it to `ArduinoSimulator`.

## Acceptance criteria
- Intro plays from the local asset, with sound where browser permission allows.
- SKIP advances immediately, without duplicate speech or flashing old UI.
- Transition to the mask is smooth and reproducible.

## Report evidence
Screenshots or a screen recording; description of the opening interaction.

**Priority:** High  
**Development branch:** `feature/intro-and-interaction-flow`
'@
    },
    @{
        Title = '[Visual Design] Improve metallic mask material and background'
        Priority = 'Medium'; Status = 'Todo'; Labels = 'enhancement'
        Body = @'
## Goal
Make the machine's face look like reflective metal and replace the empty black background with a restrained generative environment.

## Tasks
- Test metallic highlights with improved lighting or a GLSL shader.
- Prototype a background using subtle particles, light waves, or a luminous halo.
- Consider a small sound-reactive visual effect.
- Preserve FaceMesh tracking, independent mouth animation, and performance.

## Acceptance criteria
- Mask clearly reads as metallic rather than flat grey.
- Background adds atmosphere without overwhelming the face.
- Human reflection and shattered-mirror effect still work.

## Report evidence
Before/after screenshots, material experiments, and performance notes.

**Priority:** Medium  
**Development branch:** `feature/intro-and-interaction-flow`
'@
    },
    @{
        Title = '[Dialogue] Rewrite the opening and machine prompts'
        Priority = 'High'; Status = 'Todo'; Labels = 'enhancement'
        Body = @'
## Goal
Give the machine a concise and natural voice that introduces disinformation surrounding Russia’s war against Ukraine.

## Suggested opening draft
> There are many lies surrounding Russia’s war against Ukraine. Some are obvious. Others are designed to sound like the truth. Let’s find out how many of them have fooled you.

This is draft wording; finalize during iteration.

## Tasks
- Rewrite introduction and phase-specific prompts in English.
- Keep the tone provocative but avoid blaming visitors for being misled.
- Speak real human and machine scores after confirmation.
- Make clear that the model's prediction is not documented truth.
- Synchronize each line with the mask and visible phase.

## Acceptance criteria
- Visitors understand what to do without outside explanation.
- Dialogue does not repeat UI instructions unnecessarily.
- No misleading claim that the classifier is a fact-checking authority.

## Report evidence
Dialogue script, rationale, and an interaction recording.

**Priority:** High  
**Development branch:** `feature/intro-and-interaction-flow`
'@
    },
    @{
        Title = '[Interaction Flow] Remove awkward pauses and clarify each phase'
        Priority = 'High'; Status = 'Todo'; Labels = 'enhancement'
        Body = @'
## Problem
Transitions between video, scoring, speech, distortion, and evidence currently have unexplained delays.

## Tasks
- Audit sequential `await` calls and phase transitions.
- Show clear visual feedback whenever input is temporarily disabled.
- Preload assets and execute independent preparation work concurrently where safe.
- Prevent overlap and double playback of voice lines.
- Make next available action obvious to a first-time visitor.

## Acceptance criteria
- A visitor can finish a round without instructions from the artist.
- Waiting states are meaningful rather than looking like a freeze.
- Existing state machine and controls remain reliable.

## Report evidence
Before/after interaction-flow diagram and short usability observations.

**Priority:** High  
**Development branch:** `feature/intro-and-interaction-flow`
'@
    },
    @{
        Title = '[Bug] Eliminate apparent freeze before documentary evidence'
        Priority = 'High'; Status = 'Todo'; Labels = 'bug'
        Body = @'
## Problem
After the visitor selects documentary evidence, the screen appears frozen for a few seconds before the sequence starts.

## Investigation
Measure time spent in `MachineDialogue`, `EvidencePresentation.expand()`, and `EvidenceSequence.preloadImages()`.

## Tasks
- Prepare evidence media before the visitor opens the expanded view.
- Start a visible transition immediately on request.
- Reveal the first prepared document during or immediately after expansion.
- Provide fallback UI if a document cannot load.

## Acceptance criteria
- The request always gives immediate visual feedback.
- No unexplained blank or frozen interval.
- Evidence sequence and return transition still work.

## Report evidence
Measured delays and before/after video.

**Priority:** High  
**Development branch:** `feature/intro-and-interaction-flow`
'@
    },
    @{
        Title = '[Art Direction] Redesign documentary evidence presentation'
        Priority = 'Later'; Status = 'Todo'; Labels = 'enhancement'
        Body = @'
## Goal
Give the documentary evidence a distinctive artistic design without sacrificing accuracy and legibility.

## Ideas to investigate
- Cinematic framing for the medal, military documents, and dated evidence.
- Highlight important Russian-language text and transition to clearly labeled English translations.
- Keep provenance, source links, and historical chronology readable.
- Integrate document animations with the expanding information canvas.

## Acceptance criteria
- The important evidence and its source are understandable at exhibition distance.
- Artistic effects do not misrepresent or obscure primary documents.

## Report evidence
Storyboard, screenshots, and a short design rationale.

**Priority:** Deferred until the core scene flow is polished.
'@
    },
    @{
        Title = '[Art Direction] Create an expressive round ending and NEXT transition'
        Priority = 'Later'; Status = 'Todo'; Labels = 'enhancement'
        Body = @'
## Goal
Replace the static ending of a round with a reflective moment that leads naturally to the next claim.

## Ideas to investigate
- End with a concise question or moment of silence.
- Restore the unified mirror smoothly after evidence.
- Signal NEXT without interrupting the artistic experience.
- Clear previous distortion and scores at the correct point.

## Acceptance criteria
- Visitors know the round has finished and what action comes next.
- No duplicated dialogue or visible stale content in the following round.

## Report evidence
Storyboard and recorded interaction.

**Priority:** Deferred.
'@
    },
    @{
        Title = '[Completed] Generative shattered-mirror effect'
        Priority = 'Done'; Status = 'Done'; Labels = 'documentation'
        Body = @'
## Completed milestone
The working unified-mirror prototype includes a real-time fractured reflection whose intensity depends on evaluation error.

## Implemented
- Face-tracked live camera reflection.
- Dynamically generated irregular glass fragments using triangulation.
- Fragment displacement, glass detail, initial flash, and falling shards.
- Intensity based on the human score and verified reference.

## Current decision
**Keep this effect unchanged** during the intro and interaction-flow work.

## Report evidence
Screenshot/video showing weak and strong distortion; brief explanation of the distortion formula and generative geometry.

**Status:** Completed before the current iteration.
'@
    }
)

Write-Host "Creating $($cards.Count) issues and adding them to Project $projectNumber..."
foreach ($card in $cards) {
    # Avoid accidental duplicate creation when the script is re-run.
    $existing = & gh issue list --repo $repo --state all --limit 200 --json title,url | ConvertFrom-Json | Where-Object { $_.title -eq $card.Title } | Select-Object -First 1
    if ($LASTEXITCODE -ne 0) { throw 'Could not list issues.' }
    if ($existing) {
        $url = $existing.url
        Write-Host "Existing: $($card.Title) -> $url"
    } else {
        $bodyFile = New-TemporaryFile
        try {
            Set-Content -Path $bodyFile.FullName -Value $card.Body -Encoding UTF8
            $url = (& gh issue create --repo $repo --title $card.Title --body-file $bodyFile.FullName --label $card.Labels)
            if ($LASTEXITCODE -ne 0) { throw "Could not create issue: $($card.Title)" }
            $url = $url.Trim()
            Write-Host "Created: $url"
        } finally { Remove-Item $bodyFile.FullName -ErrorAction SilentlyContinue }
    }
    & gh project item-add $projectNumber --owner $owner --url $url
    if ($LASTEXITCODE -ne 0) {
        Write-Warning "Could not add to Project #$projectNumber. Check permissions with: gh auth refresh -s project"
    } else {
        Write-Host "Added to project: $url"
    }
    if ($card.Status -eq 'Done') {
        $number = [int]($url.Split('/')[-1])
        & gh issue close $number --repo $repo --reason completed
        if ($LASTEXITCODE -ne 0) { Write-Warning "Could not close completed issue $number" }
    }
}
Write-Host 'Finished. Check https://github.com/users/galasokolova/projects/6'
