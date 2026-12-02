// src/pages/About.tsx
import React from "react";
import AIPrivacyNotice from "../components/AIPrivacyNotice";
import "./styles/AboutPage.css";

const ARBORETUM_URL = "https://github.com/ritesh-kanchi/Arboretum";
const ARBORETUM_PAPER_URL = "https://dl.acm.org/doi/10.1145/3772318.3791656";
const OLLI_URL = "https://github.com/umwelt-data/olli";
const OLLI_DOCS_URL = "https://umwelt-data.github.io/olli/";
//const BRIANNA_URL = "https://www.briannawimer.com/";

const About: React.FC = () => {
  return (
    <main className="about" aria-labelledby="about-title">
      <header className="about__hero">
        <div className="about__heroInner">
          <h1 id="about-title" className="about__title">
            About Complex-Image-Accessibility
          </h1>
          <p className="about__lede">
            Turn complex images and lecture slides into text that people can review, edit, and share.
          </p>
        </div>
      </header>

      <div className="about__content">
        {/* Overview */}
        <section className="about__section" aria-labelledby="overview-title">
          <h2 id="overview-title" className="about__h2">
            What Complex-Image-Accessibility is
          </h2>
          <p className="about__p">
            Complex images—such as flowcharts, decision trees, process maps, and organizational charts—play a central role in how people learn, reason, and communicate. Yet they are still largely treated as static images, leaving many
            people without access to the information they convey.
          </p>
          <p className="about__p">
            Our current demo helps instructors create alt text, longer descriptions, and transcriptions of visible text.
            Upload a single image or a PDF or PowerPoint (.pptx) slide deck, review the results, and share the diagrams you choose.
            AI-generated descriptions are drafts: someone familiar with the subject should check them for missing details and errors.
          </p>
        </section>

        <section className="about__section" aria-labelledby="workflow-title">
          <h2 id="workflow-title" className="about__h2">How it works</h2>
          <ol className="about__steps">
            <li>Upload an image or slide deck. PowerPoint files are converted automatically.</li>
            <li>For slides, review the detected diagrams: adjust the crop boxes, remove unwanted diagrams, or add a missing one.</li>
            <li>Generate and edit the alt text and descriptions, then choose who can access the results and share a link.</li>
          </ol>
          <p className="about__p">The image-description workflow does not generate tactile graphics or navigable node lists.</p>
        </section>

        <section className="about__section" aria-labelledby="privacy-title">
          <h2 id="privacy-title" className="about__h2">Your materials and privacy</h2>
          <AIPrivacyNotice expanded />
        </section>

        {/* The problem */}
        <section className="about__section" aria-labelledby="problem-title">
          <h2 id="problem-title" className="about__h2">
            The problem
          </h2>
          <p className="about__p">
            For many blind and disabled learners, complex images remain one of the most persistent barriers to understanding
            course material, documentation, and decision-making tools. When complex images are inaccessible, access is
            delayed, partial, or missing entirely.
          </p>
          <p className="about__p">
            Today, accessibility often relies on manual, one-off fixes: writing ad-hoc descriptions, retrofitting images,
            or relying on individual expertise without shared tools or structure. This approach doesn’t scale, and it
            rarely supports deeper understanding of how a complex image actually works.
          </p>
          <p className="about__p">
            At the same time, the responsibility for providing accessible complex images often falls on people who are not
            accessibility experts—or who did not originally design the complex image and may lack deep domain knowledge of its
            content. Existing accessibility guidance for complex images is often fragmented, underspecified, or focused on
            minimum requirements rather than on what it actually means to understand a complex image. As a result, complex images
            may technically meet guidelines while still failing to provide real access.
          </p>
        </section>

        {/* Our approach */}
        <section className="about__section" aria-labelledby="approach-title">
          <h2 id="approach-title" className="about__h2">
            Our approach
          </h2>
          <p className="about__p">
            We combine AI-generated drafts with human review. Instructors can correct the crop and wording before sharing,
            adding the context their students need. A description should explain important relationships, not just list colors and shapes.
          </p>
          <p className="about__p">
            The project also includes specialized tools for structured data and charts. These are separate from the image-description workflow;
            generating a description does not establish that the image can be converted accurately into another representation.
            The research and open-source tools below inform those parts of the project.
          </p>
         
        </section>

        {/* Arboretum */}
        <section className="about__section" aria-labelledby="arboretum-title">
          <h2 id="arboretum-title" className="about__h2">
             Arboretum
          </h2>
          <p className="about__p">
            Support for trees, binary trees, linked lists, and arrays uses code and output designs from{" "}
            <a className="about__link" href={ARBORETUM_URL} target="_blank" rel="noopener noreferrer">
              Arboretum<span className="sr-only"> (opens in a new tab)</span>
            </a>
            , an open-source tool for authoring accessible data structures, released under the MIT license.
            Arboretum was created by Ritesh Kanchi, Kaija Frierson, Venkatesh Potluri, Ronald Metoyer, Jennifer Mankoff, Miya Natsuhara, and Matt X. Wang.
          </p>
          <div className="about__callout" role="note" aria-label="Arboretum publication">
            <div className="about__calloutTitle">Arboretum paper</div>
            <a className="about__link" href={ARBORETUM_PAPER_URL} target="_blank" rel="noopener noreferrer">
              Read the Arboretum paper (ACM Digital Library)
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </section>
        {/* Olli */}
        <section className="about__section" aria-labelledby="olli-title">
          <h2 id="olli-title" className="about__h2">
            Olli
          </h2>
          <p className="about__p">
            The navigable chart on the Charts page is built with{" "}
            <a className="about__link" href={OLLI_URL} target="_blank" rel="noopener noreferrer">
              Olli<span className="sr-only"> (opens in a new tab)</span>
            </a>
            , an open-source library from the MIT Visualization Group that turns a visualization into a structured
            outline that screen reader users can explore by keyboard, released under the BSD 3-Clause license. Olli
            lets you move from the whole chart down to individual values, jump to an axis, and open the underlying
            data as a table.
          </p>
          <div className="about__callout" role="note" aria-label="Olli documentation">
            <div className="about__calloutTitle">Olli documentation</div>
            <a className="about__link" href={OLLI_DOCS_URL} target="_blank" rel="noopener noreferrer">
              Read the Olli documentation
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </section>
        {/* ALT text (to be added) */}

        {/* Who it's for */}
        <section className="about__section" aria-labelledby="for-title">
          <h2 id="for-title" className="about__h2">
            Who Complex-Image-Accessibility is for
          </h2>
          <p className="about__p">
            Complex-Image-Accessibility is designed for educators, researchers, instructional designers, and organizations that rely on
            complex images to teach, explain, and communicate ideas—and who want those complex images to be usable by everyone.
          </p>
          <p className="about__p">
            If you create, maintain, or are responsible for sharing complex images—and need to provide accessible access to
            them without being an accessibility specialist or a domain expert—Complex-Image-Accessibility provides structured support to
            make that possible.
          </p>
        </section>

        {/* Creator 
        <section className="about__section" aria-labelledby="creator-title">
          <h2 id="creator-title" className="about__h2">
            About the creator
          </h2>
          <p className="about__p">
            Complex-Image-Accessibility was created by{" "}
            <a className="about__link" href={BRIANNA_URL} target="_blank" rel="noopener noreferrer">
              Brianna Wimer
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            , a Google PhD Fellow in Human-Computer Interaction whose research focuses on making diagrams and
            visualizations accessible to people with disabilities.
          </p>
        </section> */}
      </div>
    </main>
  );
};

export default About;
