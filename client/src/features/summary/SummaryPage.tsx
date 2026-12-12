import { Panel } from '../../components/tui/panel/Panel';
import { PageTitle } from '../../components/PageTitle';
import './summaryPage.css';

const fetchInfo = [
  { label: 'Role', value: 'Senior Software Developer' },
  { label: 'Location', value: 'Toronto, ON' },
  { label: 'Focus', value: 'Backend Services' },
  { label: 'Status', value: 'Available for work' },
];

const fetchStack = [
  'TypeScript',
  'NestJS',
  'React',
  'Python',
  'Rust',
  'MQTT',
  'Linux',
];

export const SummaryPage = () => (
  <>
    <PageTitle title="Summary" />
    <Panel title="Summary" grow>
      <div className="summary-layout">
        <div className="summary-text">
          <h3 className="summary-name">Michael Angelini</h3>
          <p>
            <strong className="a-string">Senior Software Developer </strong>with
            6 years of experience building production systems across{' '}
            <span className="a-keyword">
              backend services, networking, and industrial automation
            </span>
            . Proven track record in startup and enterprise environments. Most
            recently architecting{' '}
            <span className="a-keyword">
              MQTT device-to-cloud communication, scalable cloud APIs, and
              production-line automation
            </span>{' '}
            to maximize throughput and system reliability.
          </p>

          <section className="summary-fetch">
            <p className="summary-fetch-rule a-comment" aria-hidden="true">
              -----------------
            </p>
            <br></br>
            <dl className="summary-fetch-info">
              {fetchInfo.map(({ label, value }) => (
                <div key={label} className="summary-fetch-row">
                  <dt className="a-keyword">{label}:</dt>
                  <dd>{value}</dd>
                </div>
              ))}
              <div className="summary-fetch-row">
                <dt className="a-keyword">Stack:</dt>
                <dd>
                  <ul className="summary-tags">
                    {fetchStack.map((tech) => (
                      <li key={tech} className="a-string">
                        {tech}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </section>
        </div>

        {/* Placeholder until the real photo is added to client/public/ */}
        <div className="summary-photo">
          {/*<img
            src="/summary-photo-placeholder.svg"
            alt="Photo of Michael Angelini"
          />*/}
        </div>
      </div>
    </Panel>
  </>
);
