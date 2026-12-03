import{j as e}from"./jsx-runtime-3WVvLOaR.js";import{u as i}from"./index-2WVCztv_.js";function s(n){const t={a:"a",blockquote:"blockquote",code:"code",em:"em",h2:"h2",h3:"h3",li:"li",p:"p",strong:"strong",ul:"ul",...i(),...n.components};return e.jsxs(e.Fragment,{children:[e.jsx(t.p,{children:`Automated testing is an essential part of modern web development, allowing developers to produce code and deploy frequently with confidence.
As AI tools become more prevalent, and humans are less involved in the writing of code, it becomes even more important to have comprehensive testing in place.`}),`
`,e.jsx(t.p,{children:"This article will summarise my thoughts on how developers should approach testing, focused on frontend and full-stack applications."}),`
`,e.jsx(t.h2,{children:"Tests should reflect the user experience"}),`
`,e.jsx(t.p,{children:"Tests should be written from the perspective of the user, and know as little about implementation details as possible."}),`
`,e.jsx(t.p,{children:"This means that tests should be written in a way that reflects how a user would interact with the application. For example:"}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsxs(t.li,{children:['Click the button with text "OK", then the modal should close',`
`,e.jsxs(t.ul,{children:[`
`,e.jsxs(t.li,{children:[e.jsx(t.strong,{children:"NOT"}),' When the button with ID "submit-button" is clicked, then the modal should close']}),`
`,e.jsxs(t.li,{children:[e.jsx(t.strong,{children:"NOT"})," When the button is clicked, then a ",e.jsx(t.code,{children:"closeModal"})," function is called/action is dispatched"]}),`
`,e.jsxs(t.li,{children:[e.jsx(t.strong,{children:"NOT"})," When the button is clicked, then the ",e.jsx(t.code,{children:"modalMock.close"})," function is called"]}),`
`]}),`
`]}),`
`]}),`
`,e.jsx(t.p,{children:"This approach ensures that tests are resilient to changes in the implementation details - the component can be refactored without having to update the tests."}),`
`,e.jsx(t.p,{children:"If you have to mock implementation details, then you are coupling the tests to the implementation, and they will break when the implementation changes."}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsx(t.li,{children:"Only network requests, databases, randomness, time, and third-party systems should be mocked."}),`
`,e.jsx(t.li,{children:"Do not mock implementation details of your own code, such as functions, components, or classes."}),`
`,e.jsx(t.li,{children:"Avoid mocking third-party libraries unless absolutely necessary, as this ties the tests to the specific implementation of that library."}),`
`]}),`
`,e.jsx(t.p,{children:"If you have to change tests when you change the implementation, then those tests provide no confidence that your change is safe, and are just a maintenance burden that slows down development."}),`
`,e.jsx(t.h2,{children:"Favour integration tests over unit tests"}),`
`,e.jsx(t.p,{children:"Integration tests are tests that cover multiple components or parts of the application working together, rather than testing a single component or function in isolation."}),`
`,e.jsx(t.p,{children:"It's better to write tests for the highest level component possible, than for each individual component and function."}),`
`,e.jsx(t.p,{children:"This relates to the previous idea - This allows refactoring without having to update tests."}),`
`,e.jsx(t.p,{children:"And if you have low-level pure function tests, whose logic is also covered by tests of a higher level component, then you should delete them - They are only a maintenance burden."}),`
`,e.jsxs(t.blockquote,{children:[`
`,e.jsx(t.p,{children:`"Many people freak out at throwing away tests, but you should if they don't buy you anything. If the same thing is tested multiple ways, that's coupling, and coupling costs."`}),`
`,e.jsx(t.p,{children:e.jsxs(t.em,{children:["Kent Beck - ",e.jsx(t.a,{href:"https://martinfowler.com/articles/is-tdd-dead/",children:"https://martinfowler.com/articles/is-tdd-dead/"})]})}),`
`]}),`
`,e.jsx(t.h2,{children:"Test run speed is vital"}),`
`,e.jsx(t.p,{children:"Tests must run quickly, otherwise developers will not run them as part of their workflow."}),`
`,e.jsx(t.p,{children:"Running tests for a specific feature or small changes should take seconds on a local machine."}),`
`,e.jsx(t.p,{children:"Running the full test suite should take a maximum of 10 minutes."}),`
`,e.jsx(t.p,{children:"For this reason, it's important that the majoring of tests are integration or unit tests that do not run with a full browser/server environment."}),`
`,e.jsx(t.p,{children:"Save end-to-end tests for critical user journeys."}),`
`,e.jsx(t.h2,{children:"Categorising tests by type is not important"}),`
`,e.jsx(t.p,{children:"It's common to categorise tests by type, such as unit tests, component tests, integration tests, smoke tests, end-to-end tests, etc."}),`
`,e.jsx(t.p,{children:'Nobody seems to agree on the exact definition on what is a "unit" vs "component", and how high-level a test can be before it becomes an "integration test".'}),`
`,e.jsx(t.p,{children:"For example, a test for a React component which renders some other components"}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsx(t.li,{children:"Some say it's a unit test because it's a single thing that you can construct in one line with a single interface and outputs (The buttons/text within the rendered output)."}),`
`,e.jsx(t.li,{children:"Some say it's a component test because you're rendering a component and it's not purely logic (there's UI, state, the React framework etc.)."}),`
`,e.jsx(t.li,{children:"Some say it's an integration test because you are combining multiple components into another system."}),`
`]}),`
`,e.jsx(t.p,{children:"I think trying to agree on a name for this is a waste of time. I don't care what label you want to put on this test. It does not change how the test is written, just keep it as user-focused as possible."}),`
`,e.jsx(t.h2,{children:"Test stability is critical"}),`
`,e.jsx(t.p,{children:"Tests should be stable and not flake or fail intermittently. Flaky tests erode trust in the test suite and slow down development."}),`
`,e.jsx(t.p,{children:"For end-to-end tests, your entire infrastructure (frontend, APIs and databases) should be able to be deployed in a docker stack, so that the tests always will be consistent."}),`
`,e.jsx(t.p,{children:"Any dependencies that cannot be included in the stack (e.g. third party APIs) should be mocked."}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsx(t.li,{children:"Consider writing contract tests for those mocked dependencies that assert that they conform to the expected API."}),`
`]}),`
`,e.jsx(t.h2,{children:"Use test-driven development (most of the time)"}),`
`,e.jsx(t.p,{children:"Test-driven development is the process of writing tests before writing the code that implements the feature."}),`
`,e.jsx(t.p,{children:"This is a great way to ensure that tests are written from the user's perspective, and that they do not depend on implementation details."}),`
`,e.jsx(t.p,{children:"This also ensures high test coverage, as you are writing tests for every feature as you implement it."}),`
`,e.jsx(t.h3,{children:"Great use cases for tdd"}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsx(t.li,{children:"Fixing a bug"}),`
`,e.jsx(t.li,{children:"Pure functions (mainly utility libraries, or packages/libraries with public API e.g. A/B testing library)"}),`
`,e.jsx(t.li,{children:"(Well-Defined) UI components with design specifications"}),`
`,e.jsxs(t.li,{children:["API endpoints",`
`,e.jsxs(t.ul,{children:[`
`,e.jsx(t.li,{children:"This really extends to anything with clearly defined inputs and outputs - Mock as little as possible (don't mock third party libraries, do mock network requests)"}),`
`]}),`
`]}),`
`]}),`
`,e.jsx(t.h3,{children:"When not to use TDD"}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsxs(t.li,{children:["Experimental UI components or prototypes",`
`,e.jsxs(t.ul,{children:[`
`,e.jsx(t.li,{children:"If there is a rough idea of the feature functionality but we want to play with it, it's impractical to TDD - Writing tests for logic first before writing any UI code may encourage overly complex implementation. In this situation, it's best to experiment with the UI components/flow first (with no-op or very basic logic handlers), then write UI level tests for the logic, then implement the logic. This still achieves the same end result of good test coverage, and high level tests that are not tied to the implementation details."}),`
`]}),`
`]}),`
`,e.jsxs(t.li,{children:["Exploratory development/Proof of Concept",`
`,e.jsxs(t.ul,{children:[`
`,e.jsx(t.li,{children:"TDD forces you to decide on the interface a solution will have upfront - This is not what we want when quickly exploring multiple potential solutions to a problem."}),`
`,e.jsx(t.li,{children:"In this case we do not want to limit our ability to rapidly experiment with different ideas."}),`
`]}),`
`]}),`
`,e.jsxs(t.li,{children:["Tooling/scripts",`
`,e.jsxs(t.ul,{children:[`
`,e.jsx(t.li,{children:'Often there are some helper scripts or tools that are written to help out developers, generate documentation or reports etc. These are often some variation of "read files from file system, extract information, write new files", and due to the heavy filesystem reliance would be overly cumbersome to write tests for, and as long as this is only for internal use/not a production system they would not provide much value. If it has complicated logic I might write tests for those functions, but not the file reading/writing.'}),`
`]}),`
`]}),`
`]}),`
`,e.jsx(t.h3,{children:"Be careful not to take TDD too far"}),`
`,e.jsx(t.p,{children:`Some people take the "red-green-refactor" approach too strictly, and write very small tests and then very minimal logic for that test, and don't take the time to consider the bigger picture and flexibility for future changes.
It's best to write high-level tests that focus on user behaviour and outcomes, rather than individual functions and components.`})]})}function o(n={}){const{wrapper:t}={...i(),...n.components};return t?e.jsx(t,{...n,children:e.jsx(s,{...n})}):s(n)}function l(){return e.jsx(o,{})}export{l as default};
